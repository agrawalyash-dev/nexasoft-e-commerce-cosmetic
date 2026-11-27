import type {
  Access,
  CollectionBeforeValidateHook,
  CollectionConfig,
  FieldAccess,
  Where,
} from 'payload'
import { APIError } from 'payload'

import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { isDocumentOwner } from '@/access/isDocumentOwner'
import { checkRole } from '@/access/utilities'

import {
  ratingSummary,
  ratingSummaryByProduct,
  listProductReviews,
  submitReview,
} from './endpoints'
import {
  MAX_CONTENT_LENGTH,
  MAX_TITLE_LENGTH,
  REVIEW_STATUSES,
  ReviewStatus,
  assertValidRating,
  getRelationshipID,
  toDocumentID,
} from './shared'
import { hasVerifiedPurchase } from './verifiedPurchases'

interface ReviewLike {
  id?: string | number
  customer?: unknown
  product?: unknown
  rating?: unknown
  status?: unknown
}

const authenticatedOnly: Access = ({ req }) => Boolean(req.user?.id)

const customerCanWriteProfile: FieldAccess = ({ req }) => Boolean(req.user?.id)

const neverWrite: FieldAccess = () => false

const reviewProductWriteAccess: FieldAccess = ({ req }) => Boolean(req.user?.id)

const reviewsReadAccess: Access = ({ req }) => {
  if (checkRole(['admin'], req.user)) return true

  const approved: Where = { status: { equals: 'approved' } }
  if (!req.user?.id) return approved

  return {
    or: [approved, { customer: { equals: req.user.id } }],
  }
}

const originalStatus = (value: unknown): ReviewStatus =>
  REVIEW_STATUSES.includes(value as ReviewStatus) ? (value as ReviewStatus) : 'pending'

/**
 * Derives every protected value from the request/original document, validates
 * the rating, and enforces one review per customer and product.
 */
const normalizeReview: CollectionBeforeValidateHook = async ({
  data: incomingData,
  operation,
  originalDoc,
  req,
}) => {
  if (!req.user?.id) {
    throw new APIError('You must be logged in to submit a review.', 401)
  }

  if (!incomingData) {
    throw new APIError('Review data is required.', 400)
  }

  const data = incomingData
  const original = originalDoc as ReviewLike | undefined
  const isAdmin = checkRole(['admin'], req.user)

  if (operation === 'create') {
    data.customer = req.user.id
    data.status = 'pending'
  } else {
    data.customer = getRelationshipID(original?.customer) ?? getRelationshipID(data.customer)
    data.product = data.product ?? original?.product

    if (!isAdmin) {
      data.product = getRelationshipID(original?.product) ?? data.product
      // Any customer edit goes back into the moderation queue: a rejected review can be
      // fixed and resubmitted, and an approved one can't be rewritten without a re-check.
      data.status = 'pending'
    } else if (data.status === undefined) {
      data.status = originalStatus(original?.status)
    }
  }

  if (data.rating === undefined && operation === 'update') {
    data.rating = original?.rating
  }
  assertValidRating(data.rating)

  const customerID = toDocumentID(data.customer)
  const productID = toDocumentID(data.product)

  if (customerID !== null && productID !== null) {
    data.verifiedPurchase = await hasVerifiedPurchase({
      customerID,
      payload: req.payload,
      productID,
      req,
    })

    const constraints: Where[] = [
      { customer: { equals: customerID } },
      { product: { equals: productID } },
    ]

    if (operation === 'update') {
      constraints.push({ id: { not_equals: original?.id } })
    }

    const duplicate = await req.payload.find({
      collection: 'reviews',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      pagination: false,
      req,
      where: { and: constraints },
    })

    if (duplicate.docs.length > 0) {
      throw new APIError(
        'You have already reviewed this product. Update your existing review.',
        409,
      )
    }
  }

  return data
}

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  access: {
    admin: ({ req }) => checkRole(['admin'], req.user),
    create: authenticatedOnly,
    delete: isDocumentOwner,
    read: reviewsReadAccess,
    update: isDocumentOwner,
  },
  admin: {
    defaultColumns: ['product', 'customer', 'rating', 'status', 'verifiedPurchase'],
    group: 'Ecommerce',
    useAsTitle: 'title',
  },
  endpoints: [submitReview, listProductReviews, ratingSummary, ratingSummaryByProduct],
  fields: [
    {
      name: 'product',
      type: 'relationship',
      access: {
        create: reviewProductWriteAccess,
        update: adminOnlyFieldAccess,
      },
      relationTo: 'products',
      required: true,
    },
    {
      name: 'customer',
      type: 'relationship',
      access: {
        create: neverWrite,
        update: neverWrite,
      },
      relationTo: 'users',
      required: true,
    },
    {
      name: 'rating',
      type: 'number',
      max: 5,
      min: 1,
      required: true,
      validate: (value: unknown) =>
        value === undefined || Number.isInteger(value) || 'Rating must be a whole number.',
    },
    {
      name: 'title',
      type: 'text',
      maxLength: MAX_TITLE_LENGTH,
    },
    {
      name: 'content',
      type: 'textarea',
      maxLength: MAX_CONTENT_LENGTH,
    },
    {
      name: 'status',
      type: 'select',
      access: {
        create: neverWrite,
        update: adminOnlyFieldAccess,
      },
      defaultValue: 'pending',
      options: [...REVIEW_STATUSES],
    },
    {
      name: 'verifiedPurchase',
      type: 'checkbox',
      access: {
        create: neverWrite,
        update: neverWrite,
      },
      defaultValue: false,
    },
  ],
  hooks: {
    beforeValidate: [normalizeReview],
  },
  indexes: [
    {
      fields: ['customer', 'product'],
      unique: true,
    },
  ],
  labels: {
    plural: 'Reviews',
    singular: 'Review',
  },
  timestamps: true,
}
