import { cn } from '@/utilities/cn'
import { Star } from 'lucide-react'
import React from 'react'

type Props = {
  rating: number
  className?: string
  /** Tailwind size class for each star */
  size?: string
}

/** Read-only star rating. Supports fractions (4.3 fills 30% of the fifth star). */
export function Stars({ rating, className, size = 'size-4' }: Props) {
  const clamped = Math.max(0, Math.min(5, rating))

  return (
    <span
      aria-label={`${clamped.toFixed(1).replace(/\.0$/, '')} out of 5 stars`}
      className={cn('inline-flex items-center gap-0.5', className)}
      role="img"
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, clamped - i))
        return (
          <span aria-hidden className={cn('relative inline-block', size)} key={i}>
            <Star
              className={cn('absolute inset-0 text-line', size)}
              fill="currentColor"
              strokeWidth={0}
            />
            {fill > 0 ? (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star className={cn('text-rose', size)} fill="currentColor" strokeWidth={0} />
              </span>
            ) : null}
          </span>
        )
      })}
    </span>
  )
}
