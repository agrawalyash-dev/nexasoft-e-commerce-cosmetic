import configPromise from '@payload-config'
import { getPayload } from 'payload'

/** Products and categories for the home page. Never throws: an empty store still renders. */
export async function getHomeData() {
  const payload = await getPayload({ config: configPromise })

  const productSelect = {
    title: true,
    slug: true,
    gallery: true,
    categories: true,
    priceInINR: true,
    enableVariants: true,
    variants: true,
    variantTypes: true,
    createdAt: true,
    inventory: true,
  } as const

  const published = { _status: { equals: 'published' } } as const

  try {
    const [favourites, newest, categories] = await Promise.all([
      payload.find({
        collection: 'products',
        depth: 1,
        draft: false,
        limit: 8,
        overrideAccess: false,
        select: productSelect,
        sort: '-priceInINR',
        where: published,
      }),
      payload.find({
        collection: 'products',
        depth: 1,
        draft: false,
        limit: 8,
        overrideAccess: false,
        select: productSelect,
        sort: '-createdAt',
        where: published,
      }),
      payload.find({
        collection: 'categories',
        // depth 1 populates the category image (an upload relationship to media)
        depth: 1,
        limit: 6,
        pagination: false,
        sort: 'title',
      }),
    ])

    const counts = await Promise.all(
      categories.docs.map((category) =>
        payload
          .count({
            collection: 'products',
            overrideAccess: false,
            where: {
              and: [published, { categories: { contains: category.id } }],
            },
          })
          .then((result) => result.totalDocs)
          .catch(() => 0),
      ),
    )

    return {
      favourites: favourites.docs,
      newest: newest.docs,
      categories: categories.docs.map((category, i) => ({
        ...category,
        productCount: counts[i],
      })),
    }
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Could not load home page data' })
    return { favourites: [], newest: [], categories: [] }
  }
}
