'use client'

import { useCartDrawer } from '@/providers/CartDrawer'
import { cn } from '@/utilities/cn'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Check, Loader2, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import React, { useState } from 'react'
import { toast } from 'sonner'

type Props = {
  productID: number
  slug: string
  /** Products with shades must be chosen on the product page first */
  needsChoice: boolean
  optionWord: string
  soldOut: boolean
  className?: string
}

const base =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border text-sm font-semibold tracking-[0.01em] transition-colors'

/** "Add to bag" on product cards. */
export function QuickAdd({ productID, slug, needsChoice, optionWord, soldOut, className }: Props) {
  const { addItem } = useCart()
  const { openCart } = useCartDrawer()
  const [state, setState] = useState<'idle' | 'adding' | 'added'>('idle')

  if (soldOut) {
    return (
      <span className={cn(base, 'cursor-not-allowed border-line text-taupe', className)}>
        Sold out
      </span>
    )
  }

  if (needsChoice) {
    return (
      <Link
        className={cn(
          base,
          'border-cocoa/80 text-cocoa hover:bg-cocoa hover:text-ivory',
          className,
        )}
        href={`/products/${slug}`}
      >
        Choose {optionWord}
      </Link>
    )
  }

  const onClick = async () => {
    if (state === 'adding') return
    setState('adding')
    try {
      await addItem({ product: productID })
      setState('added')
      openCart()
      setTimeout(() => setState('idle'), 1800)
    } catch {
      setState('idle')
      toast.error('Could not add this to your bag. Please try again.')
    }
  }

  return (
    <button
      aria-busy={state === 'adding'}
      className={cn(
        base,
        'border-cocoa bg-cocoa text-ivory hover:border-gold-deep hover:bg-gold-deep',
        className,
      )}
      onClick={onClick}
      type="button"
    >
      {state === 'adding' ? (
        <Loader2 className="size-4 animate-spin" />
      ) : state === 'added' ? (
        <Check className="size-4" strokeWidth={2} />
      ) : (
        <ShoppingBag className="size-4" strokeWidth={1.75} />
      )}
      {state === 'added' ? 'Added' : 'Add to bag'}
    </button>
  )
}
