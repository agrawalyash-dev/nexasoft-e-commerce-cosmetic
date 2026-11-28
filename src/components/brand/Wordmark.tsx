import { brand } from '@/brand'
import { cn } from '@/utilities/cn'
import React from 'react'

import { LogoMark } from './LogoMark'

/** Logo: gold leaf mark, store name in the serif, and an optional small tagline */
export function Wordmark({
  className,
  showTagline = false,
  gradientId,
  tone = 'dark',
}: {
  className?: string
  /** Small line under the name (desktop header) */
  showTagline?: boolean
  /** Unique ID when the logo appears more than once on a page */
  gradientId?: string
  /** 'light' on dark backgrounds such as the footer */
  tone?: 'dark' | 'light'
}) {
  return (
    <span className={cn('inline-flex items-center gap-[0.45em] leading-none', className)}>
      <LogoMark className="h-[2.1em] w-auto shrink-0" gradientId={gradientId} />
      <span className="flex flex-col items-center">
        <span className="font-display text-[1.75em] uppercase tracking-[0.16em]">{brand.name}</span>
        {showTagline && brand.logoTagline ? (
          <span
            className={cn(
              'mt-1 text-[0.48em] font-semibold uppercase tracking-[0.34em]',
              tone === 'light' ? 'text-[#e3c27a]' : 'text-[#9c7128]',
            )}
          >
            {brand.logoTagline}
          </span>
        ) : null}
      </span>
    </span>
  )
}
