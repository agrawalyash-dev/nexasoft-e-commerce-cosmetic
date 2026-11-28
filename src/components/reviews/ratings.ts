import configPromise from '@payload-config'
import { getPayload } from 'payload'

export type ProductRating = { average: number; count: number }
export type RatingMap = Record<string, ProductRating>

/**
 * Average approved rating for many products in one query, for product cards.
 * Keyed by product ID as a string. Products without reviews are left out. Never throws.
 */
export async function getProductRatings(productIDs: (number | string)[]): Promise<RatingMap> {
  const ids = [...new Set(productIDs.map(Number).filter(Number.isFinite))]
  if (!ids.length) return {}

  try {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'reviews',
      depth: 0,
      limit: 0,
      overrideAccess: true,
      pagination: false,
      select: { product: true, rating: true },
      where: {
        and: [{ product: { in: ids } }, { status: { equals: 'approved' } }],
      },
    })

    const totals: Record<string, { sum: number; count: number }> = {}
    for (const review of result.docs) {
      const id = String(typeof review.product === 'object' ? review.product?.id : review.product)
      if (!Number.isInteger(review.rating)) continue
      totals[id] ??= { sum: 0, count: 0 }
      totals[id].sum += review.rating
      totals[id].count += 1
    }

    return Object.fromEntries(
      Object.entries(totals).map(([id, { sum, count }]) => [
        id,
        { average: Math.round((sum / count) * 10) / 10, count },
      ]),
    )
  } catch {
    return {}
  }
}

/** IDs of products whose average approved rating is at least `min`. Never throws. */
export async function getProductIDsWithMinRating(min: number): Promise<number[]> {
  try {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'reviews',
      depth: 0,
      limit: 0,
      overrideAccess: true,
      pagination: false,
      select: { product: true, rating: true },
      where: { status: { equals: 'approved' } },
    })

    const totals = new Map<number, { sum: number; count: number }>()
    for (const review of result.docs) {
      const id = Number(typeof review.product === 'object' ? review.product?.id : review.product)
      if (!Number.isFinite(id) || !Number.isInteger(review.rating)) continue
      const entry = totals.get(id) ?? { sum: 0, count: 0 }
      entry.sum += review.rating
      entry.count += 1
      totals.set(id, entry)
    }

    return [...totals.entries()]
      .filter(([, { sum, count }]) => sum / count >= min)
      .map(([id]) => id)
  } catch {
    return []
  }
}
