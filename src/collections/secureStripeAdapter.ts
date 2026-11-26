import { stripeAdapter } from '@payloadcms/plugin-ecommerce/payments/stripe'
import type { PaymentAdapter } from '@payloadcms/plugin-ecommerce/types'
import type { CollectionSlug, DefaultDocumentIDType, PayloadRequest } from 'payload'

type StripeAdapterArgs = Parameters<typeof stripeAdapter>[0]
type ConfirmOrderArgs = Parameters<PaymentAdapter['confirmOrder']>[0]

const PRODUCTS_SLUG = 'products' as const
const VARIANTS_SLUG = 'variants' as const
const SETTLEMENT_POLL_INTERVAL_MS = 25
const SETTLEMENT_WAIT_TIMEOUT_MS = 500

/**
 * Wraps the public Stripe adapter so order settlement uses a conditional atomic
 * inventory update. Plugin/PG code is left untouched.
 */
export const createSecureStripeAdapter = (args: StripeAdapterArgs): PaymentAdapter => {
  const adapter = stripeAdapter(args)

  return {
    ...adapter,
    confirmOrder: (confirmArgs) =>
      adapter.confirmOrder({
        ...confirmArgs,
        finalizeOrder: ({ orderData, transactionID }) =>
          finalizeOrderSecurely({
            cartID: confirmArgs.data.cartID,
            cartsSlug: (confirmArgs.cartsSlug ?? 'carts') as CollectionSlug,
            orderData,
            ordersSlug: (confirmArgs.ordersSlug ?? 'orders') as CollectionSlug,
            req: confirmArgs.req,
            transactionID,
            transactionsSlug: (confirmArgs.transactionsSlug ?? 'transactions') as CollectionSlug,
          }),
      }),
  }
}

type FinalizeOrderSecurelyArgs = {
  cartID: unknown
  cartsSlug: CollectionSlug
  orderData: Record<string, unknown>
  ordersSlug: CollectionSlug
  req: PayloadRequest
  transactionID: DefaultDocumentIDType
  transactionsSlug: CollectionSlug
}

/**
 * Mirrors the plugin's canonical transaction claim and idempotency behavior,
 * but performs inventory decrement with a conditional atomic update.
 */
const finalizeOrderSecurely = async ({
  cartID,
  cartsSlug,
  orderData,
  ordersSlug,
  req,
  transactionID,
  transactionsSlug,
}: FinalizeOrderSecurelyArgs): Promise<Record<string, unknown>> => {
  const canonicalCartID = getRelationshipID(cartID)
  if (!isValidDocumentID(canonicalCartID)) {
    throw new Error('Cart ID is missing or invalid.')
  }
  if (!isValidDocumentID(transactionID)) {
    throw new Error('Transaction ID is missing or invalid.')
  }
  if (!isRecord(orderData)) {
    throw new Error('Order data is missing or invalid.')
  }

  const claimedTransaction = await req.payload.db.updateOne({
    collection: transactionsSlug,
    data: {
      status: 'processing',
    },
    options: {
      atomic: true,
    },
    req,
    where: {
      and: [
        {
          id: {
            equals: transactionID,
          },
        },
        {
          status: {
            equals: 'pending',
          },
        },
        {
          order: {
            exists: false,
          },
        },
      ],
    },
  })

  if (!claimedTransaction) {
    return waitForCanonicalOrder({
      ordersSlug,
      req,
      transactionID,
      transactionsSlug,
    })
  }

  if (!idsEqual(claimedTransaction.id, transactionID)) {
    throw new Error('Claimed transaction does not match the requested transaction.')
  }

  const transaction = await req.payload.findByID({
    id: transactionID,
    collection: transactionsSlug,
    depth: 0,
    req,
  })
  if (
    !transaction ||
    !idsEqual(transaction.id, transactionID) ||
    !isRecord(transaction) ||
    transaction.status !== 'processing'
  ) {
    throw new Error('Claimed transaction could not be loaded for settlement.')
  }

  const referencedOrders = await req.payload.find({
    collection: ordersSlug,
    depth: 0,
    limit: 1,
    pagination: false,
    req,
    where: {
      transactions: {
        equals: transactionID,
      },
    },
  })
  if (referencedOrders.totalDocs !== 0 || referencedOrders.docs.length !== 0) {
    throw new Error('An order already references the claimed transaction.')
  }

  const order = await req.payload.create({
    collection: ordersSlug,
    data: {
      ...orderData,
      transactions: [transactionID],
    },
    req,
  })
  const orderID = requireDocumentID({
    fieldName: 'order ID',
    value: order.id,
  })

  await req.payload.update({
    id: canonicalCartID,
    collection: cartsSlug,
    data: {
      purchasedAt: new Date().toISOString(),
    },
    req,
  })

  await decrementInventoryAtomically({
    items: transaction.items,
    req,
  })

  await req.payload.update({
    id: transactionID,
    collection: transactionsSlug,
    data: {
      order: orderID,
      status: 'succeeded',
    },
    req,
  })

  return order as unknown as Record<string, unknown>
}

/**
 * Decrements stock only when the current inventory can satisfy the whole line
 * item. The `where` condition and `$inc` execute in one UPDATE statement, so
 * concurrent buyers cannot both consume the same units.
 */
export const decrementInventoryAtomically = async ({
  items,
  req,
}: {
  items: unknown
  req: PayloadRequest
}): Promise<void> => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Inventory transaction items are missing or invalid.')
  }

  for (const item of items) {
    if (
      !isRecord(item) ||
      typeof item.quantity !== 'number' ||
      !Number.isFinite(item.quantity) ||
      item.quantity <= 0
    ) {
      throw new Error('Inventory item quantity is missing or invalid.')
    }

    const hasVariant = item.variant !== null && item.variant !== undefined
    const targetID = getRelationshipID(hasVariant ? item.variant : item.product)
    if (!isValidDocumentID(targetID)) {
      throw new Error('Inventory item target is missing or invalid.')
    }

    const updatedInventory = await req.payload.db.updateOne({
      collection: hasVariant ? VARIANTS_SLUG : PRODUCTS_SLUG,
      data: {
        inventory: {
          $inc: item.quantity * -1,
        },
      },
      options: {
        atomic: true,
      },
      req,
      where: {
        and: [
          {
            id: {
              equals: targetID,
            },
          },
          {
            inventory: {
              greater_than_equal: item.quantity,
            },
          },
        ],
      },
    })

    if (!updatedInventory) {
      throw new Error('Insufficient inventory to finalize order.')
    }
  }
}

const waitForCanonicalOrder = async ({
  ordersSlug,
  req,
  transactionID,
  transactionsSlug,
}: {
  ordersSlug: CollectionSlug
  req: PayloadRequest
  transactionID: DefaultDocumentIDType
  transactionsSlug: CollectionSlug
}): Promise<Record<string, unknown>> => {
  const deadline = Date.now() + SETTLEMENT_WAIT_TIMEOUT_MS

  do {
    const transaction = await req.payload.findByID({
      id: transactionID,
      collection: transactionsSlug,
      depth: 0,
      req,
    })
    if (!transaction) {
      throw new Error('Canonical transaction was not found.')
    }
    if (isRecord(transaction) && transaction.status === 'succeeded') {
      return findExactlyLinkedOrder({
        orderID: transaction.order,
        ordersSlug,
        req,
        transactionID,
      })
    }
    if (
      isRecord(transaction) &&
      transaction.status !== 'pending' &&
      transaction.status !== 'processing'
    ) {
      throw new Error('Transaction is not available for settlement.')
    }
    if (Date.now() >= deadline) {
      break
    }
    await new Promise((resolve) =>
      setTimeout(resolve, Math.min(SETTLEMENT_POLL_INTERVAL_MS, deadline - Date.now())),
    )
  } while (Date.now() <= deadline)

  throw new Error('Transaction settlement did not complete in time.')
}

const findExactlyLinkedOrder = async ({
  orderID,
  ordersSlug,
  req,
  transactionID,
}: {
  orderID: unknown
  ordersSlug: CollectionSlug
  req: PayloadRequest
  transactionID: DefaultDocumentIDType
}): Promise<Record<string, unknown>> => {
  const canonicalOrderID = requireDocumentID({
    fieldName: 'order ID',
    value: orderID,
  })
  const result = await req.payload.find({
    collection: ordersSlug,
    depth: 0,
    limit: 2,
    pagination: false,
    req,
    where: {
      transactions: {
        equals: transactionID,
      },
    },
  })
  if (
    result.totalDocs !== 1 ||
    result.docs.length !== 1 ||
    !idsEqual(result.docs[0]?.id, canonicalOrderID)
  ) {
    throw new Error('Transaction does not have exactly one canonical linked order.')
  }
  return result.docs[0] as unknown as Record<string, unknown>
}

const getRelationshipID = (value: unknown): DefaultDocumentIDType | undefined => {
  const id = isRecord(value) ? value.id : value
  return isValidDocumentID(id) ? id : undefined
}

const idsEqual = (left: unknown, right: unknown): boolean => {
  const leftID = getRelationshipID(left)
  const rightID = getRelationshipID(right)
  return leftID !== undefined && rightID !== undefined && String(leftID) === String(rightID)
}

const requireDocumentID = ({
  fieldName,
  value,
}: {
  fieldName: string
  value: unknown
}): DefaultDocumentIDType => {
  const id = getRelationshipID(value)
  if (!isValidDocumentID(id)) {
    throw new Error(`${fieldName} is missing or invalid.`)
  }
  return id
}

const isValidDocumentID = (id: unknown): id is DefaultDocumentIDType =>
  (typeof id === 'number' && Number.isFinite(id)) ||
  (typeof id === 'string' && id.trim().length > 0)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
