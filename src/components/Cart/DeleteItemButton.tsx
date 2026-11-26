'use client'

import type { CartItem } from '@/components/Cart'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Loader2, Trash2 } from 'lucide-react'
import React, { useState } from 'react'
import { toast } from 'sonner'

export function DeleteItemButton({
  item,
  onPendingChange,
}: {
  item: CartItem
  onPendingChange?: (pending: boolean) => void
}) {
  const { removeItem } = useCart()
  const [pending, setPending] = useState(false)
  const itemId = item.id

  const remove = async () => {
    if (!itemId || pending) return
    setPending(true)
    onPendingChange?.(true)
    try {
      await removeItem(itemId)
    } catch {
      toast.error('Could not remove the item. Please try again.')
      setPending(false)
      onPendingChange?.(false)
    }
  }

  return (
    <button
      aria-label="Remove from bag"
      className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-taupe transition-colors hover:bg-petal hover:text-cocoa disabled:cursor-wait"
      disabled={!itemId || pending}
      onClick={remove}
      title="Remove"
      type="button"
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Trash2 className="size-4" strokeWidth={1.5} />
      )}
    </button>
  )
}
