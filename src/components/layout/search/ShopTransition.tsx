'use client'

import { cn } from '@/utilities/cn'
import { useRouter } from 'next/navigation'
import React, { createContext, useCallback, useContext, useTransition } from 'react'

type ShopTransitionContextType = {
  isPending: boolean
  navigate: (href: string) => void
}

const ShopTransitionContext = createContext<ShopTransitionContextType>({
  isPending: false,
  navigate: () => {},
})

/** Shared loading state for the shop: filters and sorting dim the product grid while it updates. */
export function ShopTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const navigate = useCallback(
    (href: string) => {
      startTransition(() => {
        router.push(href, { scroll: false })
      })
    },
    [router],
  )

  return (
    <ShopTransitionContext.Provider value={{ isPending, navigate }}>
      {children}
    </ShopTransitionContext.Provider>
  )
}

export const useShopTransition = () => useContext(ShopTransitionContext)

/** Wraps the results so they fade while new ones load */
export function ShopResults({ children }: { children: React.ReactNode }) {
  const { isPending } = useShopTransition()
  return (
    <div
      aria-busy={isPending || undefined}
      className={cn(
        'transition-opacity duration-200',
        isPending && 'pointer-events-none opacity-45',
      )}
    >
      {children}
    </div>
  )
}
