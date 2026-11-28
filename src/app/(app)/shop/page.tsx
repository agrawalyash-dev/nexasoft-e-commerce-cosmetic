import type { Where } from 'payload'

import { productCardSelect } from '@/components/home/data'
import { ShopFilters } from '@/components/layout/search/ShopFilters'
import { ShopResults } from '@/components/layout/search/ShopTransition'
import { ShopToolbar } from '@/components/layout/search/ShopToolbar'
import { Media } from '@/components/Media'
import { ProductGridItem } from '@/components/ProductGridItem'
import { getProductIDsWithMinRating, getProductRatings } from '@/components/reviews/ratings'
import { Button } from '@/components/ui/button'
import { priceRanges, ratingFilters } from '@/lib/constants'
import { createUrl } from '@/utilities/createUrl'
import configPromise from '@payload-config'
import { ChevronLeft, ChevronRight, SearchX, X } from 'lucide-react'
import Link from 'next/link'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'

export const metadata = {
  description: 'Browse skincare, makeup, and body and hair care.',
  title: 'Shop',
}

const PER_PAGE = 24

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  searchParams: Promise<SearchParams>
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

export default async function ShopPage({ searchParams }: Props) {
  const params = await searchParams
  const searchValue = first(params.q)?.trim()
  const sort = first(params.sort)
  const categoryParam = first(params.category)
  const priceParam = first(params.price)
  const ratingParam = Number(first(params.rating))
  const page = Math.max(1, Number(first(params.page)) || 1)

  const payload = await getPayload({ config: configPromise })
  const published: Where = { _status: { equals: 'published' } }

  const [categories, totalPublished] = await Promise.all([
    payload.find({
      collection: 'categories',
      // depth 1 populates the category image (an upload relationship to media)
      depth: 1,
      limit: 50,
      pagination: false,
      select: { slug: true, title: true, image: true, description: true },
      sort: 'title',
    }),
    payload.count({ collection: 'products', overrideAccess: false, where: published }),
  ])

  const categoryCounts = await Promise.all(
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

  // Accept both ?category=skincare and the older ?category=<id>
  const activeCategory = categoryParam
    ? categories.docs.find(
        (category) => category.slug === categoryParam || String(category.id) === categoryParam,
      )
    : undefined

  const conditions: Where[] = [published]

  if (searchValue) {
    conditions.push({
      // Product descriptions are rich text (JSON), so search the title and SEO description
      or: [{ title: { like: searchValue } }, { 'meta.description': { like: searchValue } }],
    })
  }

  if (activeCategory) {
    conditions.push({ categories: { contains: activeCategory.id } })
  }

  const priceRange = priceRanges.find((range) => range.slug === priceParam)
  if (priceRange) {
    const inRange = (field: string): Where[] => [
      ...(priceRange.min !== undefined
        ? [{ [field]: { greater_than_equal: priceRange.min } }]
        : []),
      ...(priceRange.max !== undefined ? [{ [field]: { less_than_equal: priceRange.max } }] : []),
    ]
    // Products with shades keep their prices on each variant
    const variants = await payload.find({
      collection: 'variants',
      depth: 0,
      limit: 0,
      overrideAccess: true,
      pagination: false,
      select: { product: true },
      where: { and: inRange('priceInINR') },
    })
    const variantProductIDs = [
      ...new Set(
        variants.docs
          .map((variant) =>
            typeof variant.product === 'object' ? variant.product?.id : variant.product,
          )
          .filter((id): id is number => typeof id === 'number'),
      ),
    ]
    conditions.push({
      or: [
        { and: inRange('priceInINR') },
        ...(variantProductIDs.length ? [{ id: { in: variantProductIDs } }] : []),
      ],
    })
  }

  const minRating = (ratingFilters as readonly number[]).includes(ratingParam) ? ratingParam : 0
  if (minRating) {
    const ids = await getProductIDsWithMinRating(minRating)
    // [0] never matches, so "no rated products" shows an empty result instead of everything
    conditions.push({ id: { in: ids.length ? ids : [0] } })
  }

  const products = await payload.find({
    collection: 'products',
    depth: 1,
    draft: false,
    limit: PER_PAGE,
    overrideAccess: false,
    page,
    select: productCardSelect,
    sort: sort || 'title',
    where: { and: conditions },
  })

  const ratings = await getProductRatings(products.docs.map((product) => product.id))

  const heading = searchValue
    ? `Results for “${searchValue}”`
    : activeCategory
      ? activeCategory.title
      : 'Shop all'

  const categoryImage =
    !searchValue && activeCategory?.image && typeof activeCategory.image === 'object'
      ? activeCategory.image
      : undefined
  const intro = searchValue
    ? undefined
    : activeCategory
      ? activeCategory.description
      : 'Skincare, colour and care made for Indian skin and Indian weather.'

  // Filters only help once there is something to narrow down
  const showFilters = totalPublished.totalDocs >= 6

  const filterCategories = categories.docs.map((category, i) => ({
    id: category.id,
    slug: category.slug,
    title: category.title,
    count: categoryCounts[i],
  }))

  const pageHref = (target: number) => {
    const next = new URLSearchParams()
    for (const [key, value] of Object.entries(params)) {
      const v = first(value)
      if (v && key !== 'page') next.set(key, v)
    }
    if (target > 1) next.set('page', String(target))
    return createUrl('/shop', next)
  }

  return (
    <>
      {categoryImage ? (
        <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-[1.75rem] bg-sand sm:aspect-[21/9] lg:aspect-[3/1]">
          <Media
            fill
            imgClassName="object-cover"
            priority
            resource={categoryImage}
            size="(max-width: 1280px) 100vw, 1280px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-10">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-white/80">
              Category
            </p>
            <h1 className="mt-2 text-title">{heading}</h1>
            {intro ? <p className="mt-2 max-w-xl text-white/85">{intro}</p> : null}
          </div>
        </div>
      ) : (
        <div className="mb-10 flex flex-col items-center border-b border-line pb-10 text-center md:mb-12 md:pb-12">
          <p className="eyebrow">{searchValue ? 'Search' : 'The collection'}</p>
          <h1 className="mt-4 text-title text-cocoa">{heading}</h1>
          {intro ? <p className="mt-3 max-w-lg text-[0.9375rem] text-taupe">{intro}</p> : null}
          {searchValue ? (
            <Link
              className="mt-4 inline-flex items-center gap-1 text-sm text-cocoa underline decoration-cocoa/30 underline-offset-4 hover:decoration-cocoa"
              href={activeCategory ? `/shop?category=${activeCategory.slug}` : '/shop'}
            >
              <X className="size-3.5" strokeWidth={1.75} />
              Clear search
            </Link>
          ) : null}
        </div>
      )}

      <Suspense fallback={<div className="h-12" />}>
        <ShopToolbar
          categories={filterCategories}
          showFilters={showFilters}
          shown={products.totalDocs}
          total={totalPublished.totalDocs}
        />
      </Suspense>

      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-10">
        {showFilters ? (
          <aside aria-label="Filters" className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-28 rounded-2xl border border-line bg-card p-6">
              <h2 className="mb-6 font-display text-[1.75rem] leading-none text-cocoa">Filters</h2>
              <Suspense fallback={null}>
                <ShopFilters categories={filterCategories} total={totalPublished.totalDocs} />
              </Suspense>
            </div>
          </aside>
        ) : null}

        <div className={showFilters ? 'lg:col-span-9' : 'lg:col-span-12'}>
          <ShopResults>
            {products.docs.length > 0 ? (
              <ul
                className={
                  showFilters
                    ? 'grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3'
                    : products.docs.length <= 2
                      ? 'mx-auto grid max-w-4xl grid-cols-2 gap-4 sm:gap-6 lg:gap-8'
                      : 'grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4'
                }
              >
                {products.docs.map((product, i) => (
                  <li key={product.id}>
                    <ProductGridItem
                      priority={i < 3}
                      product={product}
                      rating={ratings[String(product.id)]}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center rounded-2xl border border-line bg-card px-6 py-20 text-center">
                <div className="flex size-16 items-center justify-center rounded-full bg-sand">
                  <SearchX className="size-7 text-gold-deep" strokeWidth={1.25} />
                </div>
                <p className="mt-5 font-display text-[2rem] leading-tight">Nothing matches that</p>
                <p className="mt-2 max-w-sm text-taupe">
                  Try fewer filters, a broader word like “serum” or “lip”, or browse everything.
                </p>
                <Button asChild className="mt-6" variant="outline">
                  <Link href="/shop">See all products</Link>
                </Button>
              </div>
            )}

            {products.totalPages > 1 ? (
              <nav
                aria-label="Pages"
                className="mt-16 flex items-center justify-center gap-3 border-t border-line pt-8"
              >
                {products.hasPrevPage ? (
                  <Button asChild size="sm" variant="outline">
                    <Link href={pageHref(page - 1)}>
                      <ChevronLeft strokeWidth={1.5} />
                      Previous
                    </Link>
                  </Button>
                ) : null}
                <p className="tabular px-3 text-sm text-taupe">
                  Page {products.page} of {products.totalPages}
                </p>
                {products.hasNextPage ? (
                  <Button asChild size="sm" variant="outline">
                    <Link href={pageHref(page + 1)}>
                      Next
                      <ChevronRight strokeWidth={1.5} />
                    </Link>
                  </Button>
                ) : null}
              </nav>
            ) : null}
          </ShopResults>
        </div>
      </div>
    </>
  )
}
