import type { Category } from '@/payload-types'

import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { SectionHeader } from './SectionHeader'

type Props = {
  categories: (Pick<Category, 'id' | 'slug' | 'title'> & { productCount: number })[]
}

/** Categories straight from the admin panel. No images needed: add a category and it appears here. */
export function CategoryGrid({ categories }: Props) {
  const visible = categories.filter((category) => category.productCount > 0)
  if (!visible.length) return null

  return (
    <section aria-labelledby="shop-by-category" className="container py-14 md:py-20">
      <SectionHeader
        id="shop-by-category"
        link={{ href: '/shop', label: 'Shop all' }}
        title="Shop by category"
      />

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">
        {visible.map((category) => (
          <li key={category.id}>
            <Link
              className="group flex h-full min-h-32 flex-col justify-between gap-6 rounded-xl border border-line bg-card p-5 transition-colors hover:border-cocoa hover:bg-cocoa hover:text-ivory md:min-h-36 md:p-6"
              href={`/shop?category=${category.slug}`}
            >
              <span className="text-lg font-semibold leading-snug tracking-[-0.01em] md:text-xl">
                {category.title}
              </span>
              <span className="flex items-center justify-between gap-3">
                <span className="text-sm text-taupe transition-colors group-hover:text-ivory/70">
                  {category.productCount} {category.productCount === 1 ? 'product' : 'products'}
                </span>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line transition-colors group-hover:border-ivory/30 group-hover:bg-ivory group-hover:text-cocoa">
                  <ArrowUpRight className="size-4" strokeWidth={1.75} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
