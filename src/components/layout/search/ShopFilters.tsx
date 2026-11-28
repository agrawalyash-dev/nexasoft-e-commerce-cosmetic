'use client'

import { priceRanges, ratingFilters } from '@/lib/constants'
import { cn } from '@/utilities/cn'
import { createUrl } from '@/utilities/createUrl'
import { Star } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import React from 'react'

import { useShopTransition } from './ShopTransition'

export type FilterCategory = { id: number; slug: string; title: string; count: number }

type Props = {
  categories: FilterCategory[]
  total: number
  /** Called after a filter is chosen (closes the mobile sheet) */
  onNavigate?: () => void
}

const groupTitle = 'mb-3 text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-taupe'

/** Category, price and rating filters. Every choice is a link, so filtered pages can be shared. */
export function ShopFilters({ categories, total, onNavigate }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { navigate } = useShopTransition()

  const activeCategory = searchParams.get('category')
  const activePrice = searchParams.get('price')
  const activeRating = searchParams.get('rating')

  const hrefWith = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('page')
    if (value) params.set(key, value)
    else params.delete(key)
    return createUrl(pathname, params)
  }

  const go = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    navigate(href)
    onNavigate?.()
  }

  const row = (active: boolean) =>
    cn(
      'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-[0.9375rem] transition-colors',
      active ? 'bg-cocoa font-semibold text-ivory' : 'text-cocoa hover:bg-sand',
    )

  const hasFilters = Boolean(activeCategory || activePrice || activeRating)

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className={groupTitle}>Category</p>
        <ul className="flex flex-col gap-0.5">
          <li>
            <Link
              aria-current={!activeCategory ? 'true' : undefined}
              className={row(!activeCategory)}
              href={hrefWith('category')}
              onClick={(e) => go(e, hrefWith('category'))}
              scroll={false}
            >
              All
              <span
                className={cn('text-xs tabular', activeCategory ? 'text-taupe' : 'text-ivory/70')}
              >
                {total}
              </span>
            </Link>
          </li>
          {categories.map((category) => {
            const active =
              activeCategory === category.slug || activeCategory === String(category.id)
            const href = hrefWith('category', category.slug)
            return (
              <li key={category.id}>
                <Link
                  aria-current={active ? 'true' : undefined}
                  className={row(active)}
                  href={href}
                  onClick={(e) => go(e, href)}
                  scroll={false}
                >
                  {category.title}
                  <span className={cn('text-xs tabular', active ? 'text-ivory/70' : 'text-taupe')}>
                    {category.count}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      <div>
        <p className={groupTitle}>Price</p>
        <ul className="flex flex-col gap-0.5">
          {priceRanges.map((range) => {
            const active = activePrice === range.slug
            const href = hrefWith('price', active ? undefined : range.slug)
            return (
              <li key={range.slug}>
                <Link
                  aria-current={active ? 'true' : undefined}
                  className={row(active)}
                  href={href}
                  onClick={(e) => go(e, href)}
                  scroll={false}
                >
                  <span className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className={cn(
                        'size-4 rounded-full border',
                        active ? 'border-[5px] border-gold bg-ivory' : 'border-cocoa/30',
                      )}
                    />
                    {range.label}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      <div>
        <p className={groupTitle}>Customer rating</p>
        <ul className="flex flex-col gap-0.5">
          {ratingFilters.map((min) => {
            const active = activeRating === String(min)
            const href = hrefWith('rating', active ? undefined : String(min))
            return (
              <li key={min}>
                <Link
                  aria-current={active ? 'true' : undefined}
                  className={row(active)}
                  href={href}
                  onClick={(e) => go(e, href)}
                  scroll={false}
                >
                  <span className="flex items-center gap-2">
                    <Star
                      className={cn(
                        'size-4',
                        active ? 'fill-ivory text-ivory' : 'fill-rose text-rose',
                      )}
                      strokeWidth={0}
                    />
                    {min} stars &amp; above
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      {hasFilters ? (
        <Link
          className="self-start border-b border-cocoa/30 pb-0.5 text-sm font-medium text-cocoa hover:border-cocoa"
          href={createUrl(
            pathname,
            new URLSearchParams(searchParams.get('q') ? { q: searchParams.get('q')! } : {}),
          )}
          onClick={(e) =>
            go(
              e,
              createUrl(
                pathname,
                new URLSearchParams(searchParams.get('q') ? { q: searchParams.get('q')! } : {}),
              ),
            )
          }
          scroll={false}
        >
          Clear all filters
        </Link>
      ) : null}
    </div>
  )
}
