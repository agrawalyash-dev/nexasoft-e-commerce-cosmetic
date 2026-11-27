'use client'
import type { Category, Product, Variant } from '@/payload-types'

import { brand } from '@/brand'
import { AddToCart } from '@/components/Cart/AddToCart'
import { promiseIcons } from '@/components/product/promiseIcons'
import { Price } from '@/components/Price'
import { StockIndicator } from '@/components/product/StockIndicator'
import { RichText } from '@/components/RichText'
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

  return (
    <div className="flex flex-col">
      {category ? <p className="text-sm text-taupe">{category.title}</p> : null}
      <h1 className="mt-2 font-display text-title text-cocoa">{product.title}</h1>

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

      <div className="mt-4 text-xl">
        {hasVariants ? (
          <Price highestAmount={highestAmount} lowestAmount={lowestAmount} />
        ) : (
          <Price amount={amount} />
        )}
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
        <Suspense fallback={null}>
          <AddToCart product={product} />
        </Suspense>
      </div>

      {brand.promises.length ? (
        <ul className="mt-8 grid gap-3 rounded-md bg-card p-5 text-sm">
          {brand.promises.slice(0, 3).map((promise) => {
            const Icon = promiseIcons[promise.icon] || Leaf
            return (
              <li className="flex items-center gap-3" key={promise.title}>
                <Icon className="size-[1.1rem] shrink-0 text-rose-deep" strokeWidth={1.5} />
                <span>
                  <span className="font-medium">{promise.title}.</span>{' '}
                  <span className="text-taupe">{promise.text}</span>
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
