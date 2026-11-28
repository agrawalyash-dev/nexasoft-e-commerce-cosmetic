import type { Homepage, Product } from '@/payload-types'

import { displayName } from '@/components/reviews/data'
import { getProductRatings, type RatingMap } from '@/components/reviews/ratings'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const productCardSelect = {
  title: true,
  slug: true,
  gallery: true,
  categories: true,
  priceInINR: true,
  compareAtPriceInINR: true,
  badge: true,
  enableVariants: true,
  variants: true,
  variantTypes: true,
  createdAt: true,
  inventory: true,
} as const

export type Testimonial = {
  id: number
  rating: number
  title: string
  content: string
  authorName: string
  verifiedPurchase: boolean
  product: { title: string; slug: string } | null
}

const EMPTY = {
  favourites: [] as Partial<Product>[],
  newest: [] as Partial<Product>[],
  categories: [] as Awaited<ReturnType<typeof loadCategories>>,
  ratings: {} as RatingMap,
  testimonials: [] as Testimonial[],
  homepage: null as Homepage | null,
}

async function loadCategories() {
  const payload = await getPayload({ config: configPromise })
  const published = { _status: { equals: 'published' } } as const

  const categories = await payload.find({
    collection: 'categories',
    // depth 1 populates the category image (an upload relationship to media)
    depth: 1,
    limit: 12,
    pagination: false,
    sort: 'title',
  })

  const counts = await Promise.all(
    categories.docs.map((category) =>
      payload
        .count({
          collection: 'products',
          overrideAccess: false,
          where: { and: [published, { categories: { contains: category.id } }] },
        })
        .then((result) => result.totalDocs)
        .catch(() => 0),
    ),
  )

  return categories.docs.map((category, i) => ({ ...category, productCount: counts[i] }))
}

/** Everything the home page shows. Never throws: an empty store still renders. */
export async function getHomeData() {
  const payload = await getPayload({ config: configPromise })
  const published = { _status: { equals: 'published' } } as const

  try {
    const [all, newest, categories, homepage, recentReviews] = await Promise.all([
      payload.find({
        collection: 'products',
        depth: 1,
        draft: false,
        limit: 24,
        overrideAccess: false,
        select: productCardSelect,
        where: published,
      }),
      payload.find({
        collection: 'products',
        depth: 1,
        draft: false,
        limit: 8,
        overrideAccess: false,
        select: productCardSelect,
        sort: '-createdAt',
        where: published,
      }),
      loadCategories(),
      payload.findGlobal({ slug: 'homepage', depth: 1 }).catch(() => null),
      payload.find({
        collection: 'reviews',
        depth: 1,
        limit: 8,
        overrideAccess: true,
        populate: { users: { name: true }, products: { title: true, slug: true } },
        sort: '-createdAt',
        where: {
          and: [
            { status: { equals: 'approved' } },
            { rating: { greater_than_equal: 4 } },
            { content: { exists: true } },
          ],
        },
      }),
    ])

    const ratings = await getProductRatings([...all.docs, ...newest.docs].map((p) => p.id))

    // "Most loved": products marked Bestseller first, then the most reviewed and best rated
    const score = (product: Partial<Product>) => {
      const rating = ratings[String(product.id)]
      return (
        (product.badge === 'bestseller' ? 1000 : 0) +
        (rating ? rating.count * 2 + rating.average : 0)
      )
    }
    const favourites = [...all.docs].sort((a, b) => score(b) - score(a))

    const testimonials: Testimonial[] = recentReviews.docs
      .filter((review) => review.content?.trim())
      .slice(0, 6)
      .map((review) => ({
        id: review.id,
        rating: review.rating,
        title: review.title?.trim() || '',
        content: review.content!.trim(),
        authorName: displayName(review.customer),
        verifiedPurchase: Boolean(review.verifiedPurchase),
        product:
          typeof review.product === 'object' && review.product
            ? { title: review.product.title, slug: review.product.slug }
            : null,
      }))

    return {
      favourites,
      newest: newest.docs,
      categories,
      ratings,
      testimonials,
      homepage: homepage as Homepage | null,
    }
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Could not load home page data' })
    return EMPTY
  }
}
