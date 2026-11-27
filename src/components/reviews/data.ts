import type { Review, User } from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { PublicReview, RatingSummary, ReviewPage } from './types'

export const REVIEWS_PER_PAGE = 6

const EMPTY_SUMMARY: RatingSummary = {
  averageRating: 0,
  distribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
  totalApprovedReviews: 0,
}

/** "Priya Sharma" -> "Priya S." so a customer's full name is never published. */
export const displayName = (customer: Review['customer']): string => {
  const name = typeof customer === 'object' && customer ? (customer as User).name?.trim() : ''
  if (!name) return 'Verified customer'

  const [first, ...rest] = name.split(/\s+/)
  const last = rest.at(-1)
  return last ? `${first} ${last[0].toUpperCase()}.` : first
}

const toPublicReview = (review: Review): PublicReview => ({
  id: review.id,
  rating: review.rating,
  title: review.title?.trim() || '',
  content: review.content?.trim() || '',
  authorName: displayName(review.customer),
  verifiedPurchase: Boolean(review.verifiedPurchase),
  createdAt: review.createdAt,
})

/** Average and star breakdown of approved reviews. Never throws. */
export async function getRatingSummary(productID: number): Promise<RatingSummary> {
  try {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'reviews',
      depth: 0,
      limit: 0,
      overrideAccess: true,
      pagination: false,
      select: { rating: true },
      where: {
        and: [{ product: { equals: productID } }, { status: { equals: 'approved' } }],
      },
    })

    const distribution = { ...EMPTY_SUMMARY.distribution }
    let total = 0
    let count = 0

    for (const { rating } of result.docs) {
      if (Number.isInteger(rating) && rating >= 1 && rating <= 5) {
        distribution[String(rating) as keyof typeof distribution] += 1
        total += rating
        count += 1
      }
    }

    return {
      averageRating: count ? Math.round((total / count) * 10) / 10 : 0,
      distribution,
      totalApprovedReviews: count,
    }
  } catch {
    return EMPTY_SUMMARY
  }
}

/**
 * One page of approved reviews, newest first. Uses the Local API so we can show the
 * reviewer's first name; only the fields in PublicReview ever leave the server.
 */
export async function getApprovedReviews(productID: number, page = 1): Promise<ReviewPage> {
  try {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'reviews',
      depth: 1,
      limit: REVIEWS_PER_PAGE,
      overrideAccess: true,
      page,
      populate: { users: { name: true } },
      sort: '-createdAt',
      where: {
        and: [{ product: { equals: productID } }, { status: { equals: 'approved' } }],
      },
    })

    return {
      reviews: result.docs.map(toPublicReview),
      hasNextPage: result.hasNextPage,
      nextPage: result.nextPage ?? null,
    }
  } catch {
    return { reviews: [], hasNextPage: false, nextPage: null }
  }
}
