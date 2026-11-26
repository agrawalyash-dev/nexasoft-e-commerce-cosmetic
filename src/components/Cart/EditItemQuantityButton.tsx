'use client'

import { CartItem } from '@/components/Cart'
import { cn } from '@/utilities/cn'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Loader2, MinusIcon, PlusIcon } from 'lucide-react'
import React, { useMemo, useState } from 'react'
import { toast } from 'sonner'

/** − [qty] + stepper for one bag line. Shows a spinner while the change is saved. */
export function QuantityStepper({ item, className }: { item: CartItem; className?: string }) {
  const { decrementItem, incrementItem } = useCart()
  const [pending, setPending] = useState<'plus' | 'minus' | null>(null)

  const maxReached = useMemo(() => {
    const target =
      item.variant && typeof item.variant === 'object'
        ? item.variant
        : item.product && typeof item.product === 'object'
          ? item.product
          : null

    if (target && typeof target.inventory === 'number' && typeof item.quantity === 'number') {
      return item.quantity >= target.inventory
    }
    return false
  }, [item])

  const change = async (type: 'plus' | 'minus') => {
    if (!item.id || pending) return
    setPending(type)
    try {
      if (type === 'plus') await incrementItem(item.id)
      else await decrementItem(item.id)
    } catch {
      toast.error('Could not update the quantity. Please try again.')
    } finally {
      setPending(null)
    }
  }

  const buttonClass =
    'flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-cocoa transition-colors hover:bg-petal disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent'

  return (
    <div
      aria-busy={Boolean(pending) || undefined}
      className={cn(
        'flex h-10 items-center gap-0.5 rounded-full border border-line bg-card px-0.5',
        className,
      )}
    >
      <button
        aria-label="Reduce quantity"
        className={buttonClass}
        disabled={Boolean(pending)}
        onClick={() => change('minus')}
        type="button"
      >
        <MinusIcon className="size-3.5" strokeWidth={2} />
      </button>
      <span
        className="tabular flex w-6 items-center justify-center text-sm font-medium"
        aria-live="polite"
      >
        {pending ? <Loader2 className="size-3.5 animate-spin text-taupe" /> : item.quantity}
      </span>
      <button
        aria-label="Increase quantity"
        className={buttonClass}
        disabled={Boolean(pending) || maxReached}
        onClick={() => change('plus')}
        title={maxReached ? 'No more in stock' : undefined}
        type="button"
      >
        <PlusIcon className="size-3.5" strokeWidth={2} />
      </button>
    </div>
  )
}

/** Kept for compatibility with older imports */
export function EditItemQuantityButton({ item }: { item: CartItem; type: 'minus' | 'plus' }) {
  return <QuantityStepper item={item} />
}
