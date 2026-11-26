import { ShopTransitionProvider } from '@/components/layout/search/ShopTransition'
import React, { Suspense } from 'react'

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <ShopTransitionProvider>
        <div className="container pb-20 pt-8 md:pt-12">{children}</div>
      </ShopTransitionProvider>
    </Suspense>
  )
}
