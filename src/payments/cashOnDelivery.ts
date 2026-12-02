import type { PaymentAdapter, PaymentAdapterArgs } from '@payloadcms/plugin-ecommerce/types'
import type { CollectionSlug, DefaultDocumentIDType, GroupField, PayloadRequest } from 'payload'

import { queueOrderPlacedEmails } from '@/email/send'

export const COD_METHOD = 'cod' as const
export const CART_ALREADY_ORDERED = 'This cart has already been ordered.'

type CashOnDeliveryArgs = PaymentAdapterArgs

type FlatCartItem = {
  product: DefaultDocumentIDType
  quantity: number
  variant?: DefaultDocumentIDType
  [key: string]: unknown
}

/**
 * Cash on Delivery payment method.
 *
 * Nothing is charged online. The flow still uses the ecommerce plugin's
 * payment endpoints, so cart validation, stock checks, inventory decrement and
 * order creation all run exactly like they did with a card gateway:
 *
 * 1. POST /api/payments/cod/initiate       → records a pending transaction
 * 2. POST /api/payments/cod/confirm-order  → turns that transaction into an order
 *
 * The cash is collected by the courier. Mark the order "Delivered" in the admin
 * once the parcel is handed over and paid for.
 */
export const cashOnDeliveryAdapter = (args: CashOnDeliveryArgs = {}): PaymentAdapter => {
  const label = args.label || 'Cash on Delivery'

  const baseFields: GroupField['fields'] = [
    {
      name: 'shippingAddress',
      type: 'json',
      label: 'Delivery address (snapshot)',
      admin: { readOnly: true },
    },
  ]

  const group: GroupField = {
    name: COD_METHOD,
    type: 'group',
    label,
    ...args.groupOverrides,
    admin: {
      condition: (data) => data?.paymentMethod === COD_METHOD,
      ...args.groupOverrides?.admin,
    },
    fields:
      typeof args.groupOverrides?.fields === 'function'
        ? args.groupOverrides.fields({ defaultFields: baseFields })
        : baseFields,
  }

  return {
    name: COD_METHOD,
    label,
    group,

    initiatePayment: async ({ data, req, transactionsSlug }) => {
      const { billingAddress, cart, currency, customerEmail, shippingAddress } = data
      const amount = cart?.subtotal

      if (!currency) throw new Error('Currency is required.')
      if (!cart?.items?.length) throw new Error('Cart is empty or not provided.')
      if (!customerEmail || typeof customerEmail !== 'string') {
        throw new Error('A valid customer email is required to place an order.')
      }
      if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
        throw new Error('A valid amount is required to place an order.')
      }

      const delivery = shippingAddress || billingAddress
      if (!delivery?.addressLine1 || !delivery?.city || !delivery?.phone) {
        throw new Error('A delivery address with a phone number is required for cash on delivery.')
      }

      // Reject a cart that was already turned into an order, before recording a
      // transaction that could never be confirmed.
      const storedCart = (await req.payload.findByID({
        id: cart.id as DefaultDocumentIDType,
        collection: 'carts',
        depth: 0,
        overrideAccess: true,
        req,
        select: { purchasedAt: true },
      })) as unknown as { purchasedAt?: string | null } | null
      if (!storedCart) throw new Error('Cart not found.')
      if (storedCart.purchasedAt) throw new Error(CART_ALREADY_ORDERED)

      const items = flattenCartItems(cart.items)

      const transaction = await req.payload.create({
        collection: transactionsSlug as CollectionSlug,
        data: {
          ...(req.user
            ? { customer: req.user.id }
            : { customerEmail: normalizeEmail(customerEmail) }),
          amount,
          billingAddress: stripAddress(billingAddress),
          cart: cart.id,
          currency: currency.toUpperCase(),
          items,
          paymentMethod: COD_METHOD,
          status: 'pending',
          [COD_METHOD]: {
            shippingAddress: stripAddress(delivery),
          },
        } as Record<string, unknown>,
        req,
      })

      return {
        message: 'Order ready to be placed with cash on delivery.',
        transactionID: transaction.id,
      }
    },

    confirmOrder: async ({ data, finalizeOrder, req, transactionsSlug = 'transactions' }) => {
      const transactionID = data.transactionID as unknown

      if (!isValidID(transactionID)) throw new Error('Transaction ID is required.')
      if (typeof finalizeOrder !== 'function') throw new Error('Core order finalizer is required.')

      const transaction = (await req.payload.findByID({
        id: transactionID,
        collection: transactionsSlug as CollectionSlug,
        depth: 0,
        req,
      })) as unknown as Record<string, unknown> | null

      if (!transaction) throw new Error('Transaction not found.')
      if (transaction.paymentMethod !== COD_METHOD) {
        throw new Error('Transaction is not a cash on delivery transaction.')
      }
      if (!sameID(transaction.cart, data.cartID)) {
        throw new Error('Transaction does not belong to this cart.')
      }

      // The buyer confirming must be the buyer who started checkout.
      if (req.user) {
        if (!sameID(transaction.customer, req.user.id)) {
          throw new Error('Transaction does not belong to this customer.')
        }
      } else if (
        transaction.customer ||
        normalizeEmail(transaction.customerEmail) !== normalizeEmail(data.customerEmail)
      ) {
        throw new Error('Transaction does not belong to this customer.')
      }

      // The bag must not have changed since the transaction was recorded.
      await assertCartMatchesTransaction({
        cartID: data.cartID,
        req,
        transaction,
      })

      const codGroup = transaction[COD_METHOD] as { shippingAddress?: unknown } | undefined
      const purchaser = req.user
        ? { customer: req.user.id }
        : { customerEmail: normalizeEmail(data.customerEmail) }

      const order = await finalizeOrder({
        orderData: {
          amount: transaction.amount,
          currency: transaction.currency,
          ...purchaser,
          items: ((transaction.items as Record<string, unknown>[]) ?? []).map(
            ({ id: _id, product, variant, ...rest }) => ({
              ...rest,
              product: getID(product),
              ...(getID(variant) ? { variant: getID(variant) } : {}),
            }),
          ),
          shippingAddress: codGroup?.shippingAddress ?? transaction.billingAddress,
          status: 'processing',
        },
        transactionID,
      })

      // Sent after the response, once the order has been committed.
      queueOrderPlacedEmails(req.payload, order.id as DefaultDocumentIDType)

      return {
        message: 'Order placed successfully.',
        orderID: order.id as DefaultDocumentIDType,
        transactionID,
        ...(typeof order.accessToken === 'string' ? { accessToken: order.accessToken } : {}),
      }
    },
  }
}

const flattenCartItems = (items: NonNullable<unknown[]>): FlatCartItem[] =>
  items.map((raw) => {
    const item = raw as Record<string, unknown>
    const { product, variant, quantity, id: _id, ...custom } = item
    const variantID = variant ? getID(variant) : undefined
    return {
      ...custom,
      product: getID(product) as DefaultDocumentIDType,
      quantity: quantity as number,
      ...(variantID !== undefined && variantID !== null
        ? { variant: variantID as DefaultDocumentIDType }
        : {}),
    }
  })

const assertCartMatchesTransaction = async ({
  cartID,
  req,
  transaction,
}: {
  cartID: unknown
  req: PayloadRequest
  transaction: Record<string, unknown>
}) => {
  if (!isValidID(cartID)) throw new Error('Cart ID is required.')

  // This read goes through the carts afterRead hook, which recomputes the
  // subtotal from server-side prices for payment requests.
  const cart = (await req.payload.findByID({
    id: cartID,
    collection: 'carts',
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as {
    items?: unknown[]
    subtotal?: number
    purchasedAt?: string | null
  } | null

  if (!cart) throw new Error('Cart not found.')
  if (cart.purchasedAt) throw new Error(CART_ALREADY_ORDERED)

  const key = (i: { product?: unknown; variant?: unknown; quantity?: unknown }) =>
    `${String(getID(i.product))}:${String(getID(i.variant) ?? '')}:${String(i.quantity)}`

  const cartKeys = (cart.items ?? []).map((i) => key(i as Record<string, unknown>)).sort()
  const txKeys = ((transaction.items as unknown[]) ?? [])
    .map((i) => key(i as Record<string, unknown>))
    .sort()

  if (cartKeys.join('|') !== txKeys.join('|') || cart.subtotal !== transaction.amount) {
    throw new Error('Your bag changed while placing the order. Please review it and try again.')
  }
}

const ADDRESS_KEYS = [
  'title',
  'firstName',
  'lastName',
  'company',
  'addressLine1',
  'addressLine2',
  'city',
  'state',
  'postalCode',
  'country',
  'phone',
] as const

/** Keep only the address fields, dropping ids, owners and timestamps. */
const stripAddress = (address: unknown): Record<string, unknown> | undefined => {
  if (!address || typeof address !== 'object') return undefined
  const source = address as Record<string, unknown>
  const out: Record<string, unknown> = {}
  for (const k of ADDRESS_KEYS) {
    if (source[k] !== undefined && source[k] !== null) out[k] = source[k]
  }
  return out
}

const getID = (value: unknown): string | number | null | undefined => {
  if (value && typeof value === 'object' && 'id' in value) {
    return (value as { id: string | number }).id
  }
  return value as string | number | null | undefined
}

const isValidID = (value: unknown): value is DefaultDocumentIDType =>
  (typeof value === 'number' && Number.isFinite(value)) ||
  (typeof value === 'string' && value.trim().length > 0)

const sameID = (a: unknown, b: unknown) => {
  const left = getID(a)
  const right = getID(b)
  return left !== null && left !== undefined && right !== null && right !== undefined
    ? String(left) === String(right)
    : false
}

const normalizeEmail = (email: unknown) =>
  typeof email === 'string' ? email.trim().toLowerCase() : ''
