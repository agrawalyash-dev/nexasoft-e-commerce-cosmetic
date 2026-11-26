import { cn } from '@/utilities/cn'
import { ShoppingBag } from 'lucide-react'
import React from 'react'

export function OpenCartButton({
  className,
  quantity,
  ...rest
}: {
  className?: string
  quantity?: number
} & React.ComponentProps<'button'>) {
  const label = quantity ? `Open bag, ${quantity} ${quantity === 1 ? 'item' : 'items'}` : 'Open bag'

  return (
    <button
      aria-label={label}
      className={cn(
        'relative flex size-11 cursor-pointer items-center justify-center rounded-full text-cocoa transition-colors hover:bg-petal',
        className,
      )}
      title="Bag"
      type="button"
      {...rest}
    >
      <ShoppingBag className="size-[1.3rem]" strokeWidth={1.5} />
      {quantity ? (
        <span className="tabular absolute right-1 top-1 flex min-w-[1.125rem] items-center justify-center rounded-full bg-rose px-1 text-[0.6875rem] font-semibold leading-[1.125rem] text-white">
          {quantity}
        </span>
      ) : null}
    </button>
  )
}
