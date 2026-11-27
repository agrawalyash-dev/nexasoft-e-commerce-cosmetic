import type { Where } from 'payload'

import { ShopResults } from '@/components/layout/search/ShopTransition'
import { ShopToolbar } from '@/components/layout/search/ShopToolbar'
import { Media } from '@/components/Media'
import { ProductGridItem } from '@/components/ProductGridItem'
import { Button } from '@/components/ui/button'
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
  const page = Math.max(1, Number(first(params.page)) || 1)

  const payload = await getPayload({ config: configPromise })

  const categories = await payload.find({
    collection: 'categories',
    // depth 1 populates the category image (an upload relationship to media)
    depth: 1,
    limit: 50,
    pagination: false,
    select: { slug: true, title: true, image: true, description: true },
    sort: 'title',
  })

  // Accept both ?category=skincare and the older ?category=<id>
  const activeCategory = categoryParam
    ? categories.docs.find(
        (category) => category.slug === categoryParam || String(category.id) === categoryParam,
      )
    : undefined

  const conditions: Where[] = [{ _status: { equals: 'published' } }]

  if (searchValue) {
    conditions.push({
      // Product descriptions are rich text (JSON), so search the title and SEO description
      or: [{ title: { like: searchValue } }, { 'meta.description': { like: searchValue } }],
    })
  }

  if (activeCategory) {
    conditions.push({ categories: { contains: activeCategory.id } })
  }

  const products = await payload.find({
    collection: 'products',
    depth: 1,
    draft: false,
    limit: PER_PAGE,
    overrideAccess: false,
    page,
    select: {
      title: true,
      slug: true,
      gallery: true,
      categories: true,
      priceInINR: true,
      enableVariants: true,
      variants: true,
      variantTypes: true,
      inventory: true,
    },
    sort: sort || 'title',
    where: { and: conditions },
  })

  const heading = searchValue
    ? `Results for “${searchValue}”`
    : activeCategory
      ? activeCategory.title
      : 'Shop all'

  const total = products.totalDocs

  // Only show the category banner on a plain category view, not on search results
  const categoryImage =
    !searchValue && activeCategory?.image && typeof activeCategory.image === 'object'
      ? activeCategory.image
      : undefined
  const categoryDescription = !searchValue ? activeCategory?.description : undefined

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
        <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-xl bg-petal sm:aspect-[21/9] md:mb-10 lg:aspect-[3/1]">
          <Media
            fill
            imgClassName="object-cover"
            priority
            resource={categoryImage}
            size="(max-width: 1280px) 100vw, 1280px"
          />
        </div>
      ) : null}

      <div className="mb-8 flex flex-col gap-3 md:mb-10">
        <h1 className="font-display text-title text-cocoa">{heading}</h1>
        {categoryDescription ? (
          <p className="max-w-2xl text-[0.9375rem] text-taupe">{categoryDescription}</p>
        ) : null}
        <div className="flex items-center gap-4 text-taupe">
          <p className="tabular">
            {total} {total === 1 ? 'product' : 'products'}
          </p>
          {searchValue ? (
            <Link
              className="inline-flex items-center gap-1 text-sm text-cocoa underline decoration-cocoa/30 underline-offset-4 hover:decoration-cocoa"
              href={activeCategory ? `/shop?category=${activeCategory.slug}` : '/shop'}
            >
              <X className="size-3.5" strokeWidth={1.75} />
              Clear search
            </Link>
          ) : null}
        </div>
      </div>

      <Suspense fallback={<div className="h-[4.5rem] border-y border-line" />}>
        <ShopToolbar activeSlug={activeCategory?.slug || undefined} categories={categories.docs} />
      </Suspense>

      <ShopResults>
        {products.docs.length > 0 ? (
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
            {products.docs.map((product, i) => (
              <li key={product.id}>
                <ProductGridItem priority={i < 4} product={product} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center py-24 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-petal">
              <SearchX className="size-7 text-rose-deep" strokeWidth={1.25} />
            </div>
            <p className="mt-5 font-display text-2xl">Nothing matches that</p>
            <p className="mt-2 max-w-sm text-taupe">
              Check the spelling, try a broader word like “serum” or “lip”, or browse everything.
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
    </>
  )
}
