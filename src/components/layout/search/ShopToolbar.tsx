'use client'

import type { Category, Media as MediaType } from '@/payload-types'

import { Media } from '@/components/Media'

import { sorting } from '@/lib/constants'
import { cn } from '@/utilities/cn'
import { createUrl } from '@/utilities/createUrl'
import { ChevronDown, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import React, { useState } from 'react'

import { useShopTransition } from './ShopTransition'

type Props = {
  categories: Pick<Category, 'id' | 'slug' | 'title' | 'image'>[]
  activeSlug?: string
}

const pill =
  'inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors'

export function ShopToolbar({ categories, activeSlug }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { isPending, navigate } = useShopTransition()
  const [target, setTarget] = useState<string | null>(null)

  const hrefFor = (slug?: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('page')
    if (slug) params.set('category', slug)
    else params.delete('category')
    return createUrl(pathname, params)
  }

  const go = (event: React.MouseEvent<HTMLAnchorElement>, href: string, key: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    setTarget(key)
    navigate(href)
  }

  const onSort = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('page')
    if (value) params.set('sort', value)
    else params.delete('sort')
    setTarget('sort')
    navigate(createUrl(pathname, params))
  }

  type PillItem = {
    key: string
    slug?: string
    title: string
    image?: MediaType
  }

  const items = ([{ key: 'all', title: 'All' }] as PillItem[]).concat(
    categories.map((category) => ({
      key: String(category.id),
      slug: category.slug || undefined,
      title: category.title,
      image: category.image && typeof category.image === 'object' ? category.image : undefined,
    })),
  )

  return (
    <div className="flex flex-col gap-3 border-y border-line py-3 md:flex-row md:items-center md:justify-between md:gap-6">
      <nav
        aria-label="Categories"
        className="no-scrollbar -mx-5 overflow-x-auto px-5 md:mx-0 md:px-0"
      >
        <ul className="flex gap-2 py-1">
          {items.map((item) => {
            const active = item.slug ? item.slug === activeSlug : !activeSlug
            const loading = isPending && target === item.key
            return (
              <li key={item.key}>
                <Link
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    pill,
                    item.image && !loading && 'pl-1.5',
                    active
                      ? 'border-cocoa bg-cocoa text-ivory'
                      : 'border-line bg-card text-cocoa hover:border-cocoa',
                  )}
                  href={hrefFor(item.slug)}
                  onClick={(event) => go(event, hrefFor(item.slug), item.key)}
                  scroll={false}
                >
                  {loading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : item.image ? (
                    <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-petal">
                      <Media fill imgClassName="object-cover" resource={item.image} size="56px" />
                    </span>
                  ) : null}
                  {item.title}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <label className="flex shrink-0 items-center justify-between gap-3 text-sm text-taupe md:justify-end">
        <span className="flex items-center gap-2">
          Sort by
          {isPending && target === 'sort' ? <Loader2 className="size-3.5 animate-spin" /> : null}
        </span>
        <span className="relative">
          <select
            className="h-10 cursor-pointer appearance-none rounded-full border border-line bg-card pl-4 pr-10 text-sm font-medium text-cocoa outline-none hover:border-cocoa focus-visible:border-rose"
            disabled={isPending}
            onChange={(e) => onSort(e.target.value)}
            value={searchParams.get('sort') || ''}
          >
            {sorting.map((item) => (
              <option key={item.title} value={item.slug || ''}>
                {item.title}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-taupe"
            strokeWidth={1.75}
          />
        </span>
      </label>
    </div>
  )
}
