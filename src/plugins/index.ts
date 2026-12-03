import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { seoPlugin } from '@payloadcms/plugin-seo'
import {
  type Access,
  type CollectionAfterChangeHook,
  type CollectionAfterReadHook,
  type CollectionBeforeChangeHook,
  type CollectionBeforeOperationHook,
  type Field,
  type FieldAccess,
  type PayloadRequest,
  type Plugin,
  type Where,
} from 'payload'
import { combineWhereConstraints } from 'payload/shared'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { ecommercePlugin } from '@payloadcms/plugin-ecommerce'

import { cashOnDeliveryAdapter } from '@/payments/cashOnDelivery'
import { hasStatusEmail, queueOrderStatusEmail } from '@/email/send'

import { brand } from '@/brand'
import { Page, Post, Product } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { ProductsCollection } from '@/collections/Products'
import { adminOrPublishedStatus } from '@/access/adminOrPublishedStatus'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { checkRole } from '@/access/utilities'
import { customerOnlyFieldAccess } from '@/access/customerOnlyFieldAccess'
import { isAdmin } from '@/access/isAdmin'
import { isDocumentOwner } from '@/access/isDocumentOwner'
import { currenciesConfig } from '@/lib/currency'

import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import { cloudinaryAdapter } from '@/storage/cloudinaryAdapter'

const generateTitle: GenerateTitle<Product | Page | Post> = ({ doc }) => {
  return doc?.title ? `${doc.title} | ${brand.name}` : `${brand.name} | ${brand.tagline}`
}

const generateURL: GenerateURL<Product | Page | Post> = ({ collectionSlug, doc }) => {
  const url = getServerSideURL()
  if (!doc?.slug) return url
  if (collectionSlug === 'posts') return `${url}/blog/${doc.slug}`
  if (collectionSlug === 'products') return `${url}/products/${doc.slug}`
  return `${url}/${doc.slug}`
}

const allowGuestCarts = true

type CartCustomerValue = string | number | { id: string | number } | null | undefined

const getCustomerID = (value: CartCustomerValue): string | number | null | undefined => {
  if (value === null || value === undefined) return value

  return typeof value === 'object' && 'id' in value ? value.id : value
}

const hasCustomer = (value: CartCustomerValue): boolean =>
  value !== undefined && value !== null && value !== ''

const canAssignCartCustomer: FieldAccess = ({ data, req }) => {
  if (checkRole(['admin'], req.user)) return true
  if (!req.user?.id) return false

  const requestedCustomer = data?.customer as CartCustomerValue

  if (!hasCustomer(requestedCustomer)) return true

  return String(getCustomerID(requestedCustomer)) === String(req.user.id)
}

const enforceCartCustomerOwnership: CollectionBeforeChangeHook = ({ data, operation, req }) => {
  if (operation !== 'create' && operation !== 'update') return data

  const assignedCustomer = data.customer as CartCustomerValue

  if (hasCustomer(assignedCustomer) && !checkRole(['admin'], req.user)) {
    if (req.user) {
      data.customer = req.user.id
    } else {
      delete data.customer
    }
  }

  // A cart secret is only valid for an unowned guest cart. Clear it as soon as
  // the cart is attached to a customer, including admin-driven assignments.
  if (hasCustomer(data.customer as CartCustomerValue)) {
    data.secret = null
  }

  return data
}

const guestCartSecretAccess = ({ req }: Parameters<Access>[0]): boolean | Where => {
  const secret = req.context?.cartSecret ?? req.query?.secret

  if (!allowGuestCarts || !secret || typeof secret !== 'string') return false

  const constraints: Where[] = [{ secret: { equals: secret } }, { customer: { exists: false } }]

  return { and: constraints }
}

const cartOwnerOrGuestSecretAccess: Access = (args) => {
  const { req } = args

  if (checkRole(['admin'], req.user)) return true

  const constraints: Where[] = []

  if (req.user?.id) {
    constraints.push({ customer: { equals: req.user.id } })
  }

  const secretConstraint = guestCartSecretAccess(args)

  if (secretConstraint && typeof secretConstraint === 'object') {
    constraints.push(secretConstraint)
  }

  if (!constraints.length) return false

  return combineWhereConstraints(constraints, 'or')
}

const whereUsesSecret = (where?: Where): boolean => {
  if (!where) return false
  if ('secret' in where) return true

  return [...(where.and ?? []), ...(where.or ?? [])].some(whereUsesSecret)
}

// The ecommerce merge endpoint looks up its source cart with overrideAccess:true.
// Keep that internal secret lookup scoped to unowned guest carts as well.
const restrictOverrideSecretQueriesToGuestCarts: CollectionBeforeOperationHook = ({
  args,
  operation,
  overrideAccess,
  req,
}) => {
  if (operation !== 'read' || !overrideAccess || checkRole(['admin'], req.user)) return args

  const readArgs = args as { where?: Where }

  if (!whereUsesSecret(readArgs.where)) return args

  const unownedCart: Where = { customer: { exists: false } }
  const where = readArgs.where

  return {
    ...args,
    where: where?.and
      ? { ...where, and: [...where.and, unownedCart] }
      : { and: [where, unownedCart].filter(Boolean) },
  } as typeof args
}

// No product/variant-level per-line limit exists. Keep cart lines bounded so a
// single row cannot inflate totals or bypass stock checks with extreme values.
const MAX_CART_ITEM_QUANTITY = 100

type CartItemInput = {
  product?: unknown
  variant?: unknown
  quantity?: unknown
}

type ValidatableCart = {
  currency?: unknown
  items?: unknown
  subtotal?: number
}

const getRelationshipID = (value: unknown): string | number | null => {
  if (typeof value === 'string' || typeof value === 'number') return value

  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    if (typeof id === 'string' || typeof id === 'number') return id
  }

  return null
}

const sameID = (left: string | number | null, right: string | number | null): boolean =>
  left !== null && right !== null && String(left) === String(right)

// Price and inventory must come from server-fetched product/variant documents,
// never from cart item data.
const assertPurchasable = ({
  currency,
  document,
  label,
  priceField,
  quantity,
}: {
  currency: string
  document: unknown
  label: string
  priceField: string
  quantity: number
}): number => {
  const values = document as Record<string, unknown>
  const price = values?.[priceField]

  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
    throw new Error(`${label} does not have a valid price in ${currency}.`)
  }

  // A missing inventory field retains the plugin's existing "unlimited" behavior.
  const inventory = values?.inventory
  if (
    inventory !== undefined &&
    (typeof inventory !== 'number' || !Number.isFinite(inventory) || inventory < quantity)
  ) {
    throw new Error(`${label} is out of stock or does not have enough inventory.`)
  }

  return price * quantity
}

const validateCartItems = async ({
  cart,
  req,
}: {
  cart: ValidatableCart
  req: PayloadRequest
}): Promise<number> => {
  if (!Array.isArray(cart.items)) return 0

  const currency = typeof cart.currency === 'string' && cart.currency ? cart.currency : 'USD'
  const priceField = `priceIn${currency.toUpperCase()}`
  let subtotal = 0

  for (const rawItem of cart.items) {
    if (!rawItem || typeof rawItem !== 'object') {
      throw new Error('Cart item is invalid.')
    }

    const item = rawItem as CartItemInput
    const quantity = item.quantity

    if (
      !Number.isSafeInteger(quantity) ||
      (quantity as number) <= 0 ||
      (quantity as number) > MAX_CART_ITEM_QUANTITY
    ) {
      throw new Error(
        `Cart item quantity must be a whole number between 1 and ${MAX_CART_ITEM_QUANTITY}.`,
      )
    }

    const productID = getRelationshipID(item.product)
    const variantID = getRelationshipID(item.variant)

    if (productID === null) {
      throw new Error('Cart item product is required.')
    }

    if (variantID !== null) {
      const variant = await req.payload.findByID({
        collection: 'variants',
        depth: 0,
        id: variantID,
        overrideAccess: true,
        req,
        select: {
          inventory: true,
          product: true,
          [priceField]: true,
        },
      })

      if (!variant) {
        throw new Error(`Variant with ID ${variantID} not found.`)
      }

      if (
        !sameID(
          getRelationshipID((variant as unknown as Record<string, unknown>).product),
          productID,
        )
      ) {
        throw new Error(`Variant with ID ${variantID} does not belong to the selected product.`)
      }

      subtotal += assertPurchasable({
        currency,
        document: variant,
        label: `Variant with ID ${variantID}`,
        priceField,
        quantity: quantity as number,
      })
    } else {
      const product = await req.payload.findByID({
        collection: 'products',
        depth: 0,
        id: productID,
        overrideAccess: true,
        req,
        select: {
          inventory: true,
          [priceField]: true,
        },
      })

      if (!product) {
        throw new Error(`Product with ID ${productID} not found.`)
      }

      subtotal += assertPurchasable({
        currency,
        document: product,
        label: `Product with ID ${productID}`,
        priceField,
        quantity: quantity as number,
      })
    }
  }

  return subtotal
}

const validateCartItemsOnWrite: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== 'create' && operation !== 'update') return data

  await validateCartItems({ cart: data as ValidatableCart, req })

  return data
}

const isPaymentRequest = (req: PayloadRequest): boolean =>
  /\/payments\/[^/?#]+\/(initiate|confirm-order)(?:[/?#]|$)/.test(req.url ?? '')

// Vendored payment endpoints read the stored cart before charging. Re-check the
// current server-side prices/inventory here, including legacy or tampered carts.
const revalidateCartItemsOnPayment: CollectionAfterReadHook = async ({ doc, req }) => {
  if (!isPaymentRequest(req)) return doc

  const subtotal = await validateCartItems({
    cart: doc as ValidatableCart,
    req,
  })
  ;(doc as ValidatableCart).subtotal = subtotal

  return doc
}

// The vendored settlement path decrements inventory with an unconditional
// atomic $inc, then commits the order in the same request transaction. Reject
// the final transaction status update if any post-decrement stock is negative;
// that failure kills the request transaction and rolls the order back.
const rejectNegativeInventoryOnSettlement: CollectionBeforeChangeHook = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (
    operation !== 'update' ||
    data.status !== 'succeeded' ||
    (originalDoc as { status?: unknown } | undefined)?.status === 'succeeded'
  ) {
    return data
  }

  const items = (originalDoc as { items?: unknown } | undefined)?.items

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Inventory transaction items are missing or invalid.')
  }

  for (const rawItem of items) {
    if (!rawItem || typeof rawItem !== 'object') {
      throw new Error('Inventory transaction item is invalid.')
    }

    const item = rawItem as CartItemInput
    const quantity = item.quantity

    if (typeof quantity !== 'number' || !Number.isFinite(quantity) || quantity <= 0) {
      throw new Error('Inventory transaction item quantity is missing or invalid.')
    }

    const variantID = getRelationshipID(item.variant)
    const productID = getRelationshipID(item.product)
    const id = variantID ?? productID
    const collection = variantID !== null ? 'variants' : 'products'

    if (id === null) {
      throw new Error('Inventory transaction item target is missing or invalid.')
    }

    // Use find rather than findByID/dataloader so this read observes the
    // decrement made earlier in the same transaction.
    const result = await req.payload.find({
      collection,
      depth: 0,
      limit: 1,
      overrideAccess: true,
      pagination: false,
      req,
      select: { inventory: true },
      where: { id: { equals: id } },
    })

    const inventory = (result.docs[0] as { inventory?: unknown } | undefined)?.inventory

    if (typeof inventory !== 'number' || !Number.isFinite(inventory)) {
      throw new Error(`Inventory could not be verified for ${collection} with ID ${id}.`)
    }

    if (inventory < 0) {
      throw new Error(`${collection} with ID ${id} is out of stock after settlement.`)
    }
  }

  return data
}

/**
 * Adds a "Shipped" step between Processing and Completed (shown as
 * "Delivered" on the site). Each change of status emails the customer.
 */
const addShippedStatus = (field: Field): Field => {
  if (!('name' in field) || field.name !== 'status' || field.type !== 'select') return field
  const options = [...field.options]
  const hasShipped = options.some((o) => typeof o === 'object' && o.value === 'shipped')
  if (!hasShipped) {
    const at = options.findIndex((o) => typeof o === 'object' && o.value === 'processing')
    options.splice(at + 1, 0, { label: 'Shipped', value: 'shipped' })
  }
  return {
    ...field,
    admin: {
      ...field.admin,
      description:
        'Processing → Shipped → Completed (delivered and cash collected). The customer gets an email for every change.',
    },
    options: options.map((o) =>
      typeof o === 'object' && o.value === 'completed'
        ? { ...o, label: 'Completed (delivered & paid)' }
        : o,
    ),
  }
}

const fulfilmentFields: Field[] = [
  {
    name: 'courier',
    type: 'text',
    admin: {
      position: 'sidebar',
      condition: (data) => data?.status === 'shipped' || data?.status === 'completed',
      description: 'Shown in the "shipped" email. Fill in before setting the status to Shipped.',
    },
  },
  {
    name: 'trackingNumber',
    type: 'text',
    admin: {
      position: 'sidebar',
      condition: (data) => data?.status === 'shipped' || data?.status === 'completed',
    },
  },
  {
    name: 'trackingURL',
    type: 'text',
    label: 'Tracking link',
    admin: {
      position: 'sidebar',
      condition: (data) => data?.status === 'shipped' || data?.status === 'completed',
    },
  },
  {
    name: 'cancellationReason',
    type: 'textarea',
    admin: {
      position: 'sidebar',
      condition: (data) => data?.status === 'cancelled',
      description: 'Optional. Included in the cancellation email.',
    },
  },
]

const sendOrderStatusEmail: CollectionAfterChangeHook = ({ doc, operation, previousDoc, req }) => {
  if (operation !== 'update' || req.context?.skipOrderEmails) return doc
  const status = doc?.status as string | undefined
  if (status && status !== previousDoc?.status && hasStatusEmail(status)) {
    queueOrderStatusEmail(req.payload, doc.id, status)
  }
  return doc
}

export const plugins: Plugin[] = [
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formSubmissionOverrides: {
      access: {
        delete: isAdmin,
        read: isAdmin,
        update: isAdmin,
      },
      admin: {
        group: 'Content',
      },
    },
    formOverrides: {
      access: {
        delete: isAdmin,
        read: isAdmin,
        update: isAdmin,
        create: isAdmin,
      },
      admin: {
        group: 'Content',
      },
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({
                      enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'],
                    }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
  }),
  ecommercePlugin({
    access: {
      adminOnlyFieldAccess,
      adminOrPublishedStatus,
      customerOnlyFieldAccess,
      isAdmin,
      isDocumentOwner,
    },
    customers: {
      slug: 'users',
    },
    currencies: currenciesConfig,
    carts: {
      allowGuestCarts,
      cartsCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        access: {
          ...defaultCollection.access,
          delete: cartOwnerOrGuestSecretAccess,
          read: cartOwnerOrGuestSecretAccess,
          update: cartOwnerOrGuestSecretAccess,
        },
        fields: defaultCollection.fields.map((field) => {
          if ('name' in field && field.name === 'customer' && field.type === 'relationship') {
            return {
              ...field,
              access: {
                ...field.access,
                create: canAssignCartCustomer,
                update: canAssignCartCustomer,
              },
            }
          }

          return field
        }),
        hooks: {
          ...defaultCollection.hooks,
          afterRead: [revalidateCartItemsOnPayment, ...(defaultCollection.hooks?.afterRead ?? [])],
          beforeChange: [
            enforceCartCustomerOwnership,
            validateCartItemsOnWrite,
            ...(defaultCollection.hooks?.beforeChange ?? []),
          ],
          beforeOperation: [
            restrictOverrideSecretQueriesToGuestCarts,
            ...(defaultCollection.hooks?.beforeOperation ?? []),
          ],
        },
      }),
    },
    orders: {
      ordersCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        hooks: {
          ...defaultCollection.hooks,
          afterChange: [...(defaultCollection.hooks?.afterChange ?? []), sendOrderStatusEmail],
        },
        fields: [
          ...defaultCollection.fields.map(addShippedStatus),
          ...fulfilmentFields,
          {
            name: 'accessToken',
            type: 'text',
            unique: true,
            index: true,
            admin: {
              position: 'sidebar',
              readOnly: true,
            },
            hooks: {
              beforeValidate: [
                ({ value, operation }) => {
                  if (operation === 'create' || !value) {
                    return crypto.randomUUID()
                  }
                  return value
                },
              ],
            },
          },
        ],
      }),
    },
    transactions: {
      transactionsCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        hooks: {
          ...defaultCollection.hooks,
          beforeChange: [
            rejectNegativeInventoryOnSettlement,
            ...(defaultCollection.hooks?.beforeChange ?? []),
          ],
        },
      }),
    },
    payments: {
      paymentMethods: [
        // Cash on Delivery is the only way to pay. No online payment gateway.
        cashOnDeliveryAdapter(),
      ],
    },
    products: {
      productsCollectionOverride: ProductsCollection,
    },
  }),
  cloudStoragePlugin({
    collections: {
      media: {
        adapter: cloudinaryAdapter({
          cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
          apiKey: process.env.CLOUDINARY_API_KEY!,
          apiSecret: process.env.CLOUDINARY_API_SECRET!,
        }),
        prefix: 'payload-media', // Cloudinary folder
        disableLocalStorage: true,
        disablePayloadAccessControl: true, // URLs point straight at res.cloudinary.com
      },
    },
  }),
]
