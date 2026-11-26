import { Skeleton } from '@/components/Skeleton'
import React from 'react'

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading product" className="container pb-16 pt-6 md:pt-8">
      <Skeleton className="mb-8 h-4 w-48" />
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="flex flex-col-reverse gap-3 md:flex-row lg:col-span-7">
          <div className="flex gap-3 md:w-20 md:flex-col">
            <Skeleton className="aspect-[4/5] w-16 md:w-20" />
            <Skeleton className="aspect-[4/5] w-16 md:w-20" />
          </div>
          <Skeleton className="aspect-[4/5] flex-1" />
        </div>
        <div className="flex flex-col gap-4 lg:col-span-5">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-4/5" />
          <Skeleton className="h-6 w-24" />
          <Skeleton className="mt-6 h-11 w-2/3 rounded-full" />
          <Skeleton className="mt-2 h-14 w-full rounded-full" />
          <Skeleton className="mt-4 h-28 w-full" />
        </div>
      </div>
    </div>
  )
}
