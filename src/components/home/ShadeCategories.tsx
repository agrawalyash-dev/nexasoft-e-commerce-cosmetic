import type { Category } from '@/payload-types'

import { shades, Swatch } from '@/components/brand/Swatch'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import React from 'react'

type Props = {
  categories: (Pick<Category, 'id' | 'slug' | 'title'> & {
    productCount: number
  })[]
}

/** Categories drawn as swatches on a tester card. The one decorative moment on the page. */
export function ShadeCategories({ categories }: Props) {
  if (!categories.length) return null

  return (
    <section aria-labelledby="shop-by-category" className="border-y border-line bg-card">
      <div className="container py-14 md:py-20">
        <div className="mb-10 flex items-end justify-between gap-6 md:mb-14">
          <h2 className="font-display text-title text-cocoa" id="shop-by-category">
            Shop by category
          </h2>
          <Link
            className="hidden text-[0.9375rem] text-cocoa underline decoration-cocoa/30 underline-offset-[6px] hover:decoration-cocoa sm:inline"
            href="/shop"
          >
            See everything
          </Link>
        </div>

        <ul
          className={cn(
            'grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3',
            categories.length >= 6
              ? 'lg:grid-cols-6'
              : categories.length === 5
                ? 'lg:grid-cols-5'
                : 'lg:grid-cols-4',
          )}
        >
          {categories.map((category, i) => {
            const shade = shades[i % shades.length]
            return (
              <li key={category.id}>
                <Link className="group block" href={`/shop?category=${category.slug}`}>
                  <div className="origin-left transition-transform duration-300 group-hover:-rotate-2 group-hover:scale-[1.03]">
                    <Swatch color={shade.color} index={i} />
                  </div>
                  <p className="mt-4 font-display text-2xl leading-tight text-cocoa">
                    {category.title}
                  </p>
                  <p className="mt-1 text-sm text-taupe">
                    {category.productCount} {category.productCount === 1 ? 'product' : 'products'}
                  </p>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
