import { Button } from '@/components/ui/button'
import { SearchX } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

export default function NotFound() {
  return (
    <div className="container flex flex-col items-center py-20 text-center md:py-28">
      <span className="flex size-16 items-center justify-center rounded-full bg-petal text-rose-deep">
        <SearchX className="size-7" strokeWidth={1.5} />
      </span>
      <p className="mt-6 text-sm font-semibold text-rose-deep">Error 404</p>
      <h1 className="mt-2 text-title">We could not find that page</h1>
      <p className="mt-3 max-w-md text-taupe">
        The link may be old, or the product may no longer be available.
      </p>
      <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
        <Button asChild>
          <Link href="/shop">Browse the shop</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Go to the home page</Link>
        </Button>
      </div>
    </div>
  )
}
