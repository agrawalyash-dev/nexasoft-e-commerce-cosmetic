import { ProductCardSkeleton, Skeleton } from '@/components/Skeleton'
import React from 'react'

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="container py-10 md:py-14">
      <Skeleton className="h-12 w-2/3 max-w-xl" />
      <Skeleton className="mt-4 h-5 w-1/2 max-w-md" />
      <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <li key={i}>
            <ProductCardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  )
}
