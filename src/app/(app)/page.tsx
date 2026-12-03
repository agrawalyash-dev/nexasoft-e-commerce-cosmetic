import type { Metadata } from 'next'

import { brand } from '@/brand'
import { stripEmphasis } from '@/components/Emphasis'
import { getPosts } from '@/components/blog/data'
import { CategoryGrid } from '@/components/home/CategoryGrid'
import { getHomeData } from '@/components/home/data'
import { Ingredients, Routine } from '@/components/home/Editorial'
import { Hero } from '@/components/home/Hero'
import { Journal } from '@/components/home/Journal'
import { ProductRow } from '@/components/home/ProductRow'
import { Story } from '@/components/home/Story'
import { Testimonials } from '@/components/home/Testimonials'
import { TrustBar } from '@/components/home/TrustBar'
import React from 'react'

// Always show the latest products and categories from the admin panel
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { absolute: `${brand.name} | ${brand.tagline}` },
  description: stripEmphasis(brand.home.heroText),
}

export default async function HomePage() {
  const [{ categories, favourites, newest, ratings, testimonials, homepage }, posts] =
    await Promise.all([getHomeData(), getPosts({ limit: 3 })])

  const spotlight = favourites.find((product) => (product.gallery?.length ?? 0) > 0)
  const shown = favourites.slice(0, 8)
  const shownIds = new Set(shown.slice(0, 4).map((product) => product.id))
  const newIn = newest.filter((product) => !shownIds.has(product.id))

  return (
    <>
      <Hero
        categories={categories}
        homepage={homepage}
        product={spotlight}
        rating={spotlight ? ratings[String(spotlight.id)] : undefined}
      />
      <TrustBar />
      <CategoryGrid categories={categories} />
      {shown.length > 3 ? (
        <ProductRow
          eyebrow="Most loved"
          description="The products our customers come back for."
          id="favourites"
          link={{ href: '/shop', label: 'View all products' }}
          products={shown.slice(0, shown.length >= 8 ? 8 : 4)}
          ratings={ratings}
          title="Customer favourites"
        />
      ) : (
        // A small range: show every product, large and centred
        <ProductRow
          align="center"
          eyebrow={`The ${brand.name} collection`}
          description="Everything we make, made with care."
          id="favourites"
          products={shown}
          ratings={ratings}
          title="Shop the range"
        />
      )}
      <Story homepage={homepage} />
      {newIn.length >= 3 ? (
        <ProductRow
          eyebrow="Just landed"
          id="new-in"
          layout="scroll"
          link={{ href: '/shop?sort=-createdAt', label: 'See all new' }}
          products={newIn}
          ratings={ratings}
          title="New arrivals"
        />
      ) : null}
      <Routine />
      <Testimonials items={testimonials} />
      <Ingredients />
      <Journal posts={posts?.docs ?? []} />
    </>
  )
}
