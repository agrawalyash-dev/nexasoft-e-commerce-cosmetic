import type { Metadata } from 'next'

import { brand } from '@/brand'
import { getHomeData } from '@/components/home/data'
import { HelpBanner, Ingredients, Routine } from '@/components/home/Editorial'
import { Hero } from '@/components/home/Hero'
import { ProductRow } from '@/components/home/ProductRow'
import { CategoryGrid } from '@/components/home/CategoryGrid'
import React from 'react'

// Always show the latest products and categories from the admin panel
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { absolute: `${brand.name} | ${brand.tagline}` },
  description: brand.home.heroText,
}

export default async function HomePage() {
  const { categories, favourites, newest } = await getHomeData()

  const spotlight = favourites.find((product) => (product.gallery?.length ?? 0) > 0)
  const shown = favourites.slice(0, 4)
  const shownIds = new Set(shown.map((product) => product.id))
  // Only show "New in" when there is enough new stock to fill a row
  const newIn = newest.filter((product) => !shownIds.has(product.id))

  return (
    <>
      <Hero categories={categories} product={spotlight} />
      <CategoryGrid categories={categories} />
      <ProductRow
        className="pt-0 md:pt-0"
        description="A good place to start if you are new to us."
        id="favourites"
        link={{ href: '/shop', label: 'Shop all' }}
        products={shown}
        title="Our favourites"
      />
      <Routine />
      {newIn.length >= 3 ? (
        <ProductRow
          id="new-in"
          layout="scroll"
          link={{ href: '/shop?sort=-createdAt', label: 'See all new' }}
          products={newIn}
          title="New in"
        />
      ) : null}
      <Ingredients />
      <HelpBanner />
    </>
  )
}
