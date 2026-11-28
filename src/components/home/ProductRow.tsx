import type { Product } from '@/payload-types'
import type { RatingMap } from '@/components/reviews/ratings'

import { ProductGridItem } from '@/components/ProductGridItem'
import { cn } from '@/utilities/cn'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { SectionHeader } from './SectionHeader'

type Props = {
  id: string
  title: string
  eyebrow?: string
  description?: string
  products: Partial<Product>[]
  ratings?: RatingMap
  link?: { href: string; label: string }
  /** grid: up to 4 across. scroll: one swipeable row. */
  layout?: 'grid' | 'scroll'
  align?: 'left' | 'center'
  className?: string
}

export function ProductRow({
  id,
  title,
  eyebrow,
  description,
  products,
  ratings = {},
  link,
  layout = 'grid',
  align = 'left',
  className,
}: Props) {
  if (!products.length) return null

  // One to three products: bigger cards, centred, instead of a half-empty row of four
  const few = layout === 'grid' && products.length <= 3

  return (
    <section aria-labelledby={id} className={cn('container py-16 md:py-24', className)}>
      <SectionHeader
        align={align}
        description={description}
        eyebrow={eyebrow}
        id={id}
        link={link}
        title={title}
      />

      <ul
        className={cn(
          few
            ? cn(
                'mx-auto grid gap-4 sm:gap-6 lg:gap-8',
                products.length === 1 && 'max-w-sm grid-cols-1',
                products.length === 2 && 'max-w-4xl grid-cols-2',
                products.length === 3 && 'max-w-6xl grid-cols-2 md:grid-cols-3',
              )
            : layout === 'grid'
              ? 'grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6'
              : 'no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 sm:gap-5 md:mx-0 md:px-0',
        )}
      >
        {products.map((product, i) => (
          <li
            className={cn(
              layout === 'scroll' &&
                'w-[66%] shrink-0 snap-start sm:w-[40%] lg:w-[calc((100%-4.5rem)/4)]',
            )}
            key={product.id}
          >
            <ProductGridItem
              priority={layout === 'grid' && i < 4}
              sizes={few ? '(max-width: 640px) 50vw, 440px' : undefined}
              product={product}
              rating={ratings[String(product.id)]}
            />
          </li>
        ))}
      </ul>

      {link ? (
        <div className="mt-8 flex justify-center sm:hidden">
          <Link
            className="inline-flex items-center gap-2 border-b border-cocoa/25 pb-1 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-cocoa"
            href={link.href}
          >
            {link.label}
            <ArrowRight className="size-3.5" strokeWidth={2} />
          </Link>
        </div>
      ) : null}
    </section>
  )
}
