import type { Category, Media as MediaType } from '@/payload-types'

import { brand } from '@/brand'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/cn'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { SectionHeader } from './SectionHeader'

export type CategoryCardData = Pick<Category, 'id' | 'slug' | 'title' | 'image' | 'description'> & {
  productCount: number
}

const imageOf = (category: Pick<Category, 'image'>): MediaType | undefined =>
  category.image && typeof category.image === 'object' ? category.image : undefined

/** One category: photo on top, name and short line underneath. */
export function CategoryCard({
  category,
  priority,
  showCount,
}: {
  category: CategoryCardData
  priority?: boolean
  showCount?: boolean
}) {
  const image = imageOf(category)

  return (
    <Link className="group block" href={`/shop?category=${category.slug}`}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
        {image ? (
          <Media
            fill
            imgClassName="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            priority={priority}
            resource={image}
            size="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          />
        ) : (
          <span
            aria-hidden
            className="absolute inset-0 flex items-center justify-center font-display text-[5rem] text-gold/40"
          >
            {category.title.charAt(0)}
          </span>
        )}
        {showCount ? (
          <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[0.6875rem] font-semibold text-cocoa backdrop-blur">
            {category.productCount} {category.productCount === 1 ? 'item' : 'items'}
          </span>
        ) : null}
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-[1.625rem] leading-tight text-cocoa">
            {category.title}
          </h3>
          {category.description ? (
            <p className="mt-1 line-clamp-1 text-sm text-taupe">{category.description}</p>
          ) : (
            <p className="mt-1 text-sm text-taupe">
              {category.productCount} {category.productCount === 1 ? 'product' : 'products'}
            </p>
          )}
        </div>
        <span className="mt-1.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-line text-cocoa transition-colors group-hover:border-cocoa group-hover:bg-cocoa group-hover:text-ivory">
          <ChevronRight className="size-4" strokeWidth={1.75} />
        </span>
      </div>
    </Link>
  )
}

/** Categories straight from the admin panel. Only categories with products are shown, and only once there are two. */
export function CategoryGrid({ categories }: { categories: CategoryCardData[] }) {
  const visible = categories.filter((category) => category.productCount > 0)
  // A single category card on its own looks unfinished, so wait until there are two
  if (visible.length < 2) return null

  return (
    <section aria-labelledby="shop-by-category" className="bg-sand/60">
      <div className="container py-16 md:py-24">
        <SectionHeader
          align="center"
          description={brand.home.categoriesText}
          eyebrow={brand.home.categoriesEyebrow}
          id="shop-by-category"
          title={brand.home.categoriesTitle}
        />
        <ul
          className={cn(
            'grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:gap-x-6',
            visible.length >= 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4',
          )}
        >
          {visible.map((category, i) => (
            <li key={category.id}>
              <CategoryCard category={category} priority={i < 3} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
