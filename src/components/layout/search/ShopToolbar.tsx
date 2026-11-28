'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { sorting } from '@/lib/constants'
import { createUrl } from '@/utilities/createUrl'
import { ChevronDown, Loader2, Search, SlidersHorizontal } from 'lucide-react'
import { usePathname, useSearchParams } from 'next/navigation'
import React, { useState } from 'react'

import { type FilterCategory, ShopFilters } from './ShopFilters'
import { useShopTransition } from './ShopTransition'

type Props = {
  categories: FilterCategory[]
  /** All published products, for the "All" count */
  total: number
  /** Products matching the current filters */
  shown: number
  /** Show the Filters button (phones) */
  showFilters?: boolean
}

/** Search box, result count, sort, and (on phones) the filters sheet */
export function ShopToolbar({ categories, total, shown, showFilters = true }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { isPending, navigate } = useShopTransition()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [query, setQuery] = useState(searchParams.get('q') || '')

  const activeFilters = ['category', 'price', 'rating'].filter((key) =>
    searchParams.get(key),
  ).length

  const onSort = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('page')
    if (value) params.set('sort', value)
    else params.delete('sort')
    navigate(createUrl(pathname, params))
  }

  const onSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const params = new URLSearchParams(searchParams.toString())
    params.delete('page')
    if (query.trim()) params.set('q', query.trim())
    else params.delete('q')
    navigate(createUrl(pathname, params))
  }

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <form className="relative w-full md:max-w-sm" onSubmit={onSearch} role="search">
        <label className="sr-only" htmlFor="shop-search">
          Search products
        </label>
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-taupe"
          strokeWidth={1.75}
        />
        <input
          className="h-12 w-full rounded-full border border-line bg-card pl-11 pr-4 text-[0.9375rem] text-cocoa outline-none transition-colors placeholder:text-taupe/70 hover:border-taupe/50 focus-visible:border-gold"
          id="shop-search"
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search serums, lipsticks, kajal…"
          type="search"
          value={query}
        />
      </form>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <p className="flex items-center gap-2 text-sm text-taupe tabular sm:mr-2" role="status">
          {isPending ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Showing <span className="font-semibold text-cocoa">{shown}</span> of {total}
        </p>

        <div className="flex min-w-0 items-center gap-2">
          {showFilters ? (
            <Sheet onOpenChange={setSheetOpen} open={sheetOpen}>
              <SheetTrigger className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-semibold text-cocoa lg:hidden">
                <SlidersHorizontal className="size-4" strokeWidth={1.75} />
                Filters
                {activeFilters ? (
                  <span className="flex size-5 items-center justify-center rounded-full bg-gold text-[0.6875rem] text-white">
                    {activeFilters}
                  </span>
                ) : null}
              </SheetTrigger>
              <SheetContent className="overflow-y-auto px-6 pb-10 pt-6" side="left">
                <SheetTitle className="mb-6 font-display text-[2rem] font-normal">
                  Filters
                </SheetTitle>
                <SheetDescription className="sr-only">Filter products</SheetDescription>
                <ShopFilters
                  categories={categories}
                  onNavigate={() => setSheetOpen(false)}
                  total={total}
                />
              </SheetContent>
            </Sheet>
          ) : null}

          <label className="relative min-w-0 flex-1 sm:flex-none">
            <span className="sr-only">Sort by</span>
            <select
              className="h-11 w-full cursor-pointer appearance-none rounded-full border border-line bg-card pl-4 pr-10 text-sm font-semibold text-cocoa outline-none hover:border-taupe/50 focus-visible:border-gold"
              disabled={isPending}
              onChange={(e) => onSort(e.target.value)}
              value={searchParams.get('sort') || ''}
            >
              {sorting.map((item) => (
                <option key={item.title} value={item.slug || ''}>
                  Sort: {item.title}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-taupe"
              strokeWidth={1.75}
            />
          </label>
        </div>
      </div>
    </div>
  )
}
