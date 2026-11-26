import { Skeleton } from '@/components/Skeleton'
import React from 'react'

export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading checkout"
      className="grid w-full gap-8 py-10 lg:grid-cols-12"
    >
      <div className="flex flex-col gap-5 lg:col-span-7">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
      <Skeleton className="h-80 w-full lg:col-span-5" />
    </div>
  )
}
