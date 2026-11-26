import { ProductCardSkeleton, Skeleton } from '@/components/Skeleton'
import React from 'react'

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading products">
      <Skeleton className="mb-3 h-10 w-56" />
      <Skeleton className="mb-8 h-4 w-24" />
      <div className="flex gap-2 border-y border-line py-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton className="h-10 w-24 rounded-full" key={i} />
        ))}
      </div>
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <li key={i}>
            <ProductCardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  )
}
