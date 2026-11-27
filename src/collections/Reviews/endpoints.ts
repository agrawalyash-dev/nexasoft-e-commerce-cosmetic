import type { Endpoint, PayloadRequest, Where } from 'payload'
import { APIError, addDataAndFileToRequest } from 'payload'

import {
  DEFAULT_LIST_LIMIT,
  MAX_CONTENT_LENGTH,
  MAX_LIST_LIMIT,
  MAX_TITLE_LENGTH,
  assertValidRating,
  getRelationshipID,
  isAdminRequest,
  normalizeText,
  parsePositiveInteger,
  toDocumentID,
} from './shared'
import { hasVerifiedPurchase } from './verifiedPurchases'

type ReviewLike = {
  id: string | number
  content?: unknown
  customer?: unknown
  product?: unknown
  rating?: unknown
  status?: unknown
  title?: unknown
}

const buildReviewData = async ({
  data,
  existing,
  req,
}: {
  data: Record<string, unknown> | undefined
  existing?: ReviewLike
  req: PayloadRequest
}) => {
  const submitted = (key: string): unknown =>
    data && Object.prototype.hasOwnProperty.call(data, key) ? data[key] : undefined

  const productID = toDocumentID(
    submitted('product') !== undefined ? submitted('product') : existing?.product,
  )
  if (productID === null) {
    throw new APIError('A valid product is required.', 400)
  }

  const customerID = toDocumentID(existing?.customer ?? req.user?.id)
  if (customerID === null) {
    throw new APIError('You must be logged in to submit a review.', 401)
  }

  const rating = assertValidRating(
    submitted('rating') !== undefined ? submitted('rating') : existing?.rating,
  )
  const title = normalizeText(
    submitted('title') !== undefined ? submitted('title') : existing?.title,
    MAX_TITLE_LENGTH,
    'Title',
  )
  const content = normalizeText(
    submitted('content') !== undefined ? submitted('content') : existing?.content,
    MAX_CONTENT_LENGTH,
    'Review text',
  )

  const verifiedPurchase = await hasVerifiedPurchase({
    customerID,
    payload: req.payload,
    productID,
    req,
  })

  return {
    content,
    customer: customerID,
    product: productID,
    rating,
    title,
    verifiedPurchase,
  }
}

export const submitReview: Endpoint = {
  handler: async (req) => {
    if (!req.user?.id) {
      throw new APIError('You must be logged in to submit a review.', 401)
    }

    await addDataAndFileToRequest(req)

    const productID = getRelationshipID(req.data?.product)
    if (productID === null) {
      throw new APIError('A valid product is required.', 400)
    }

    const existing = await req.payload.find({
      collection: 'reviews',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      pagination: false,
      req,
      where: {
        and: [
          { customer: { equals: req.user.id } },
          { product: { equals: productID } },
        ],
      },
    })

    const existingReview = existing.docs[0] as unknown as ReviewLike | undefined
    const reviewData = await buildReviewData({
      data: req.data,
      existing: existingReview,
      req,
    })

    if (existingReview) {
      const doc = await req.payload.update({
        collection: 'reviews',
        data: reviewData,
        id: existingReview.id,
        overrideAccess: true,
        req,
      })

      return Response.json({ doc })
    }

    const doc = await req.payload.create({
      collection: 'reviews',
      data: { ...reviewData, status: 'pending' },
      overrideAccess: true,
      req,
    })

    return Response.json({ doc }, { status: 201 })
  },
  method: 'post',
  path: '/',
}

export const listProductReviews: Endpoint = {
  handler: async (req) => {
    const productID = getRelationshipID(req.routeParams?.productID)
    if (productID === null) {
      throw new APIError('A valid product ID is required.', 400)
    }

    const page = parsePositiveInteger(req.query?.page, 1)
    const limit = Math.min(
      parsePositiveInteger(req.query?.limit, DEFAULT_LIST_LIMIT),
      MAX_LIST_LIMIT,
    )

    const productConstraint: Where = { product: { equals: productID } }
    let where: Where = productConstraint

    if (!isAdminRequest(req)) {
      const visibility: Where = req.user?.id
        ? {
            or: [
              { status: { equals: 'approved' } },
              { customer: { equals: req.user.id } },
            ],
          }
        : { status: { equals: 'approved' } }

      where = { and: [productConstraint, visibility] }
    }

    const result = await req.payload.find({
      collection: 'reviews',
      depth: 0,
      limit,
      overrideAccess: true,
      page,
      req,
      sort: '-createdAt',
      where,
    })

    return Response.json(result)
  },
  method: 'get',
  path: '/product/:productID',
}

const summaryHandler: Endpoint['handler'] = async (req) => {
  const productID = getRelationshipID(req.query?.product ?? req.routeParams?.productID)
  if (productID === null) {
    throw new APIError('A valid product ID is required.', 400)
  }

  const reviews = await req.payload.find({
    collection: 'reviews',
    depth: 0,
    limit: 0,
    overrideAccess: true,
    pagination: false,
    req,
    select: { rating: true },
    where: {
      and: [
        { product: { equals: productID } },
        { status: { equals: 'approved' } },
      ],
    },
  })

  const distribution: Record<string, number> = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 }
  let totalRating = 0
  let totalApprovedReviews = 0

  for (const review of reviews.docs) {
    const rating = (review as ReviewLike).rating
    if (typeof rating === 'number' && Number.isInteger(rating) && rating >= 1 && rating <= 5) {
      distribution[String(rating)] += 1
      totalRating += rating
      totalApprovedReviews += 1
    }
  }

  return Response.json({
    averageRating:
      totalApprovedReviews === 0
        ? 0
        : Math.round((totalRating / totalApprovedReviews) * 100) / 100,
    distribution,
    product: productID,
    totalApprovedReviews,
  })
}

export const ratingSummary: Endpoint = {
  handler: summaryHandler,
  method: 'get',
  path: '/summary',
}

export const ratingSummaryByProduct: Endpoint = {
  handler: summaryHandler,
  method: 'get',
  path: '/summary/:productID',
}
