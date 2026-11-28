import type { Metadata } from 'next'

import { CategoryCard } from '@/components/home/CategoryGrid'
import { productCardSelect } from '@/components/home/data'
import { ProductRow } from '@/components/home/ProductRow'
import { getProductRatings } from '@/components/reviews/ratings'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'All categories',
  description: 'Browse every category in the store.',
}

export default async function CategoriesPage() {
  const payload = await getPayload({ config: configPromise })
  const published = { _status: { equals: 'published' } } as const

  const categories = await payload.find({
    collection: 'categories',
    depth: 1,
    limit: 50,
    pagination: false,
    sort: 'title',
  })

  // Each category with its product count and first few products
  const sections = await Promise.all(
    categories.docs.map(async (category) => {
      const products = await payload.find({
        collection: 'products',
        depth: 1,
        draft: false,
        limit: 4,
        overrideAccess: false,
        select: productCardSelect,
        sort: '-createdAt',
        where: { and: [published, { categories: { contains: category.id } }] },
      })
      return {
        category: { ...category, productCount: products.totalDocs },
        products: products.docs,
      }
    }),
  )

  const withProducts = sections.filter((section) => section.category.productCount > 0)
  const ratings = await getProductRatings(withProducts.flatMap((s) => s.products.map((p) => p.id)))

  return (
    <>
      <section className="container pb-12 pt-10 md:pb-16 md:pt-16">
        <div className="mb-12 flex flex-col items-center text-center md:mb-14">
          <p className="eyebrow">Curated collections</p>
          <h1 className="mt-4 text-title text-cocoa">All categories</h1>
          <p className="mt-3 max-w-lg text-[0.9375rem] text-taupe">
            Everything we make, grouped the way you shop for it.
          </p>
        </div>

        {withProducts.length ? (
          <ul
            className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:gap-x-6 ${
              withProducts.length === 5 || withProducts.length >= 9
                ? 'lg:grid-cols-5'
                : 'lg:grid-cols-4'
            }`}
          >
            {withProducts.map(({ category }, i) => (
              <li key={category.id}>
                <CategoryCard category={category} priority={i < 4} showCount />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-line p-12 text-center text-taupe">
            Categories will show up here once they have products.
          </p>
        )}
      </section>

      {withProducts.map(({ category, products }, i) => (
        <div className={i % 2 === 0 ? 'bg-sand/70' : undefined} key={category.id}>
          <ProductRow
            description={category.description || undefined}
            eyebrow={`Featured in ${category.title}`}
            id={`category-${category.slug}`}
            link={{
              href: `/shop?category=${category.slug}`,
              label:
                category.productCount > products.length
                  ? `See all ${category.productCount}`
                  : `Shop ${category.title.toLowerCase()}`,
            }}
            products={products}
            ratings={ratings}
            title={`${category.title} essentials`}
          />
        </div>
      ))}
    </>
  )
}
