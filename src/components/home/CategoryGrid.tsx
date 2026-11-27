import type { Category, Media as MediaType } from '@/payload-types'

import { Media } from '@/components/Media'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { SectionHeader } from './SectionHeader'

type Props = {
  categories: (Pick<Category, 'id' | 'slug' | 'title' | 'image'> & {
    productCount: number
  })[]
}

const imageOf = (category: Pick<Category, 'image'>): MediaType | undefined =>
  category.image && typeof category.image === 'object' ? category.image : undefined

const countLabel = (count: number) => `${count} ${count === 1 ? 'product' : 'products'}`

/**
 * Categories straight from the admin panel. Upload an image on a category to get a photo card;
 * categories without an image fall back to a plain text card, so nothing breaks.
 */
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
        {visible.map((category, i) => {
          const image = imageOf(category)
          const href = `/shop?category=${category.slug}`

          if (image) {
            return (
              <li key={category.id}>
                <Link
                  className="group relative flex aspect-[4/5] h-full flex-col justify-end overflow-hidden rounded-xl border border-line bg-petal"
                  href={href}
                >
                  <Media
                    fill
                    imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    priority={i < 3}
                    resource={image}
                    size="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  />
                  {/* Gradient keeps the title readable on any photo */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
                  />
                  <span className="relative flex items-end justify-between gap-3 p-4 text-white md:p-5">
                    <span className="flex flex-col gap-1">
                      <span className="text-lg font-semibold leading-snug tracking-[-0.01em] md:text-xl">
                        {category.title}
                      </span>
                      <span className="text-sm text-white/80">
                        {countLabel(category.productCount)}
                      </span>
                    </span>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/40 backdrop-blur-sm transition-colors group-hover:border-white group-hover:bg-white group-hover:text-cocoa">
                      <ArrowUpRight className="size-4" strokeWidth={1.75} />
                    </span>
                  </span>
                </Link>
              </li>
            )
          }

          return (
            <li key={category.id}>
              <Link
                className="group flex h-full min-h-32 flex-col justify-between gap-6 rounded-xl border border-line bg-card p-5 transition-colors hover:border-cocoa hover:bg-cocoa hover:text-ivory md:min-h-36 md:p-6"
                href={href}
              >
                <span className="text-lg font-semibold leading-snug tracking-[-0.01em] md:text-xl">
                  {category.title}
                </span>
                <span className="flex items-center justify-between gap-3">
                  <span className="text-sm text-taupe transition-colors group-hover:text-ivory/70">
                    {countLabel(category.productCount)}
                  </span>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line transition-colors group-hover:border-ivory/30 group-hover:bg-ivory group-hover:text-cocoa">
                    <ArrowUpRight className="size-4" strokeWidth={1.75} />
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
