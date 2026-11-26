import { brand } from '@/brand'
import { cn } from '@/utilities/cn'
import React from 'react'

/** Small round mark: the evening sun */
export function SunsetMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 20 20">
      <circle cx="10" cy="10" fill="currentColor" r="10" />
    </svg>
  )
}

export function Wordmark({
  className,
  showMark = true,
}: {
  className?: string
  showMark?: boolean
}) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      {showMark && <SunsetMark className="size-[0.95em] shrink-0 text-rose" />}
      <span className="text-[1.5em] font-bold leading-none tracking-[-0.04em]">{brand.name}</span>
    </span>
  )
}
