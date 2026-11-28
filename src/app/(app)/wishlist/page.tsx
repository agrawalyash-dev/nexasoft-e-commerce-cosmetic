import type { Metadata } from 'next'

import { WishlistGrid } from '@/components/wishlist/WishlistGrid'
import React from 'react'

export const metadata: Metadata = {
  title: 'Wishlist',
  description: 'Products you have saved for later.',
  robots: { index: false },
}

export default function WishlistPage() {
  return (
    <section className="container pb-20 pt-10 md:pt-16">
      <WishlistGrid />
    </section>
  )
}
