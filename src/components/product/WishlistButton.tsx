'use client'

import { useWishlist } from '@/providers/Wishlist'
import { cn } from '@/utilities/cn'
import { Heart } from 'lucide-react'
import React from 'react'
import { toast } from 'sonner'

type Props = {
  productID: number
  title: string
  /** overlay: round button on a product photo. inline: outlined button with a label. */
  variant?: 'overlay' | 'inline'
  className?: string
}

export function WishlistButton({ productID, title, variant = 'overlay', className }: Props) {
  const { has, toggle, ready } = useWishlist()
  const saved = ready && has(productID)

  const onClick = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    const added = toggle(productID)
    toast.success(added ? 'Saved to your wishlist' : 'Removed from your wishlist', {
      description: title,
    })
  }

  if (variant === 'inline') {
    return (
      <button
        aria-pressed={saved}
        className={cn(
          'inline-flex h-14 items-center justify-center gap-2 rounded-full border px-6 text-[0.9375rem] font-medium transition-colors',
          saved
            ? 'border-rose bg-petal text-rose-deep'
            : 'border-cocoa/25 text-cocoa hover:border-cocoa',
          className,
        )}
        onClick={onClick}
        type="button"
      >
        <Heart className={cn('size-[1.1rem]', saved && 'fill-current')} strokeWidth={1.75} />
        <span className="sr-only sm:not-sr-only">{saved ? 'Saved' : 'Wishlist'}</span>
      </button>
    )
  }

  return (
    <button
      aria-label={saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
      aria-pressed={saved}
      className={cn(
        'flex size-10 items-center justify-center rounded-full bg-white/90 text-cocoa shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white',
        saved && 'text-rose-deep',
        className,
      )}
      onClick={onClick}
      type="button"
    >
      <Heart className={cn('size-[1.15rem]', saved && 'fill-current')} strokeWidth={1.75} />
    </button>
  )
}
