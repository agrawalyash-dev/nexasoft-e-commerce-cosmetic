'use client'

import { Button } from '@/components/ui/button'
import { RefreshCw } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="container flex flex-col items-center py-24 text-center md:py-32">
      <span className="flex size-16 items-center justify-center rounded-full bg-petal text-rose-deep">
        <RefreshCw className="size-7" strokeWidth={1.25} />
      </span>
      <h1 className="mt-6 font-display text-title">This page did not load</h1>
      <p className="mt-3 max-w-md text-taupe">
        Something went wrong on our side. Try again, and if it keeps happening, come back in a few
        minutes.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={() => reset()} type="button">
          Try again
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Go to the home page</Link>
        </Button>
      </div>
    </div>
  )
}
