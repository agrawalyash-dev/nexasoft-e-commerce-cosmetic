'use client'

import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { startNavigationProgress } from '@/components/NavigationProgress'
import { createUrl } from '@/utilities/createUrl'
import { SearchIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React, { useEffect, useState } from 'react'

const suggestions = ['Serum', 'Sunscreen', 'Lipstick', 'Kajal', 'Face oil']

export function HeaderSearch({ className }: { className?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname, searchParams])

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = new FormData(e.currentTarget).get('search')?.toString().trim()
    const params = new URLSearchParams()
    if (value) params.set('q', value)
    startNavigationProgress()
    router.push(createUrl('/shop', params))
    setOpen(false)
  }

  return (
    <Sheet onOpenChange={setOpen} open={open}>
      <SheetTrigger aria-label="Search" className={className} title="Search">
        <SearchIcon className="size-[1.3rem]" strokeWidth={1.5} />
      </SheetTrigger>
      <SheetContent className="border-b border-line pb-10" side="top">
        <div className="container pt-14 md:pt-16">
          <SheetTitle className="sr-only">Search the store</SheetTitle>
          <form className="relative" onSubmit={onSubmit} role="search">
            <SearchIcon
              className="pointer-events-none absolute left-0 top-1/2 size-6 -translate-y-1/2 text-taupe"
              strokeWidth={1.5}
            />
            <input
              aria-label="Search products"
              autoComplete="off"
              autoFocus
              className="w-full border-b border-cocoa/30 bg-transparent py-4 pl-10 font-display text-3xl text-cocoa outline-none placeholder:text-taupe/60 focus-visible:border-cocoa focus-visible:outline-none md:text-4xl"
              defaultValue={searchParams.get('q') || ''}
              name="search"
              placeholder="What are you looking for?"
              type="search"
            />
          </form>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-1 text-taupe">Popular:</span>
            {suggestions.map((term) => (
              <Link
                className="rounded-full border border-line px-4 py-1.5 text-cocoa transition-colors hover:border-cocoa"
                href={`/shop?q=${encodeURIComponent(term)}`}
                key={term}
              >
                {term}
              </Link>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
