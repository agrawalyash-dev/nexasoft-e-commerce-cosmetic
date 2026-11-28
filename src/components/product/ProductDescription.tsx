'use client'
import type { Category, Product, Variant } from '@/payload-types'

import { brand } from '@/brand'
import { AddToCart } from '@/components/Cart/AddToCart'
import { promiseIcons } from '@/components/product/promiseIcons'
import { Price } from '@/components/Price'
import { StockIndicator } from '@/components/product/StockIndicator'
import { RichText } from '@/components/RichText'
import { WishlistButton } from '@/components/product/WishlistButton'
import { formatPrice } from '@/lib/formatPrice'
import { BADGE_LABELS, getPriceRange, getSaving } from '@/lib/productPrice'
import Link from 'next/link'
import { Stars } from '@/components/reviews/Stars'
import type { RatingSummary } from '@/components/reviews/types'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Leaf } from 'lucide-react'
import React, { Suspense } from 'react'

import { VariantSelector } from './VariantSelector'

export function ProductDescription({
  product,
  rating,
}: {
  product: Product
  rating?: RatingSummary
}) {
  let amount = 0,
    lowestAmount = 0,
    highestAmount = 0

  const hasVariants = product.enableVariants && Boolean(product.variants?.docs?.length)

  if (hasVariants) {
    const prices = (product.variants?.docs || [])
      .filter((variant): variant is Variant => Boolean(variant) && typeof variant === 'object')
      .map((variant) => variant.priceInINR)
      .filter((price): price is number => typeof price === 'number')

    if (prices.length) {
      lowestAmount = Math.min(...prices)
      highestAmount = Math.max(...prices)
    }
  } else if (typeof product.priceInINR === 'number') {
    amount = product.priceInINR
  }

  const category = product.categories?.find(
    (item): item is Category => typeof item === 'object' && item !== null,
  )

  const saving = getSaving(product, getPriceRange(product))

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-3">
        {category ? (
          <Link className="eyebrow hover:underline" href={`/shop?category=${category.slug}`}>
            {category.title}
          </Link>
        ) : null}
        {product.badge ? (
          <span className="rounded-full bg-cocoa px-3 py-1 text-[0.625rem] font-bold uppercase tracking-[0.16em] text-ivory">
            {BADGE_LABELS[product.badge]}
          </span>
        ) : null}
      </div>
      <h1 className="mt-3 text-title text-cocoa md:text-[3.25rem]">{product.title}</h1>

      {rating ? (
        <a
          className="mt-3 inline-flex w-fit items-center gap-2 text-sm text-taupe hover:text-cocoa"
          href="#reviews"
        >
          {rating.totalApprovedReviews > 0 ? (
            <>
              <Stars rating={rating.averageRating} />
              <span className="font-medium text-cocoa tabular">
                {rating.averageRating.toFixed(1)}
              </span>
              <span className="underline decoration-cocoa/30 underline-offset-4">
                {rating.totalApprovedReviews}{' '}
                {rating.totalApprovedReviews === 1 ? 'review' : 'reviews'}
              </span>
            </>
          ) : (
            <span className="underline decoration-cocoa/30 underline-offset-4">
              Be the first to review
            </span>
          )}
        </a>
      ) : null}

      <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-line pt-6">
        {hasVariants ? (
          <Price
            className="text-[1.75rem] font-bold text-cocoa"
            highestAmount={highestAmount}
            lowestAmount={lowestAmount}
          />
        ) : (
          <Price amount={amount} className="text-[1.75rem] font-bold text-cocoa" />
        )}
        {saving ? (
          <>
            <span className="text-base text-taupe">
              MRP <s className="tabular">{formatPrice(saving.mrp)}</s>
            </span>
            <span className="rounded-full bg-[#e3f1e8] px-2.5 py-0.5 text-sm font-bold text-leaf">
              {saving.percent}% off
            </span>
          </>
        ) : null}
      </div>

      {hasVariants && (
        <div className="mt-8">
          <Suspense fallback={null}>
            <VariantSelector product={product} />
          </Suspense>
        </div>
      )}

      <div className="mt-8 flex flex-col gap-4">
        <Suspense fallback={null}>
          <StockIndicator product={product} />
        </Suspense>
        <div className="flex gap-3">
          <div className="flex-1">
            <Suspense fallback={null}>
              <AddToCart product={product} />
            </Suspense>
          </div>
          <WishlistButton productID={product.id} title={product.title} variant="inline" />
        </div>
      </div>

      {brand.promises.length ? (
        <ul className="mt-8 grid grid-cols-3 gap-2 rounded-2xl bg-sand p-4 text-center">
          {brand.promises.slice(0, 3).map((promise) => {
            const Icon = promiseIcons[promise.icon] || Leaf
            return (
              <li className="flex flex-col items-center gap-2 px-1 py-2" key={promise.title}>
                <span className="flex size-10 items-center justify-center rounded-full bg-white text-gold">
                  <Icon className="size-[1.1rem]" strokeWidth={1.5} />
                </span>
                <span className="text-xs font-semibold leading-snug text-cocoa">
                  {promise.title}
                </span>
              </li>
            )
          })}
        </ul>
      ) : null}

      <Accordion className="mt-6 border-t border-line" defaultValue={['details']} type="multiple">
        {product.description ? (
          <AccordionItem value="details">
            <AccordionTrigger>Details</AccordionTrigger>
            <AccordionContent>
              <RichText
                className="prose-p:text-[0.9375rem] prose-p:leading-relaxed"
                data={product.description}
                enableGutter={false}
              />
            </AccordionContent>
          </AccordionItem>
        ) : null}
        <AccordionItem value="shipping">
          <AccordionTrigger>Shipping and returns</AccordionTrigger>
          <AccordionContent>
            <ul className="flex flex-col gap-2 text-[0.9375rem] text-taupe">
              {brand.promises.map((promise) => (
                <li key={promise.title}>
                  <span className="text-cocoa">{promise.title}.</span> {promise.text}
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
