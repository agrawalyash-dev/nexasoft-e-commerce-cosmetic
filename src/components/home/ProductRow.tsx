import type { Product } from '@/payload-types'

import { ProductGridItem } from '@/components/ProductGridItem'
import { cn } from '@/utilities/cn'
import React from 'react'

import { SectionHeader } from './SectionHeader'

type Props = {
  id: string
  title: string
  description?: string
  products: Partial<Product>[]
  link?: { href: string; label: string }
  /** grid: up to 4 across. scroll: one swipeable row. */
  layout?: 'grid' | 'scroll'
  className?: string
}

export function ProductRow({
  id,
  title,
  description,
  products,
  link,
  layout = 'grid',
  className,
}: Props) {
  if (!products.length) return null

  return (
    <section aria-labelledby={id} className={cn('container py-14 md:py-20', className)}>
      <SectionHeader description={description} id={id} link={link} title={title} />

      <ul
        className={cn(
          layout === 'grid'
            ? 'grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4'
            : 'no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:gap-6 md:px-0',
        )}
      >
        {products.map((product) => (
          <li
            className={cn(
              layout === 'scroll' &&
                'w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[calc((100%-4.5rem)/4)]',
            )}
            key={product.id}
          >
            <ProductGridItem product={product} />
          </li>
        ))}
      </ul>
    </section>
  )
}
