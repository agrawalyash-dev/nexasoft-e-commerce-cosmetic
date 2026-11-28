import { brand } from '@/brand'
import { Stars } from '@/components/reviews/Stars'
import { BadgeCheck, Quote } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { Testimonial } from './data'
import { SectionHeader } from './SectionHeader'

/** Real, approved 4 and 5 star reviews. Hidden when there are fewer than three. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length < 3) return null

  return (
    <section aria-labelledby="testimonials" className="container py-16 md:py-24">
      <SectionHeader
        align="center"
        eyebrow={brand.home.reviewsEyebrow}
        id="testimonials"
        title={brand.home.reviewsTitle}
      />
      <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
        {items.slice(0, 3).map((item) => (
          <li className="w-[85%] shrink-0 snap-start md:w-auto" key={item.id}>
            <figure className="flex h-full flex-col rounded-2xl border border-line/80 bg-card p-7 md:p-8">
              <div className="flex items-center justify-between">
                <Stars rating={item.rating} />
                <Quote aria-hidden className="size-7 text-gold/30" strokeWidth={1.25} />
              </div>
              <blockquote className="mt-5 flex-1">
                {item.title ? (
                  <p className="font-display text-[1.5rem] leading-tight text-cocoa">
                    “{item.title}”
                  </p>
                ) : null}
                <p className="mt-3 line-clamp-5 text-[0.9375rem] leading-relaxed text-taupe">
                  {item.content}
                </p>
              </blockquote>
              <figcaption className="mt-6 border-t border-line pt-5 text-sm">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-cocoa">
                  {item.authorName}
                  {item.verifiedPurchase ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-leaf">
                      <BadgeCheck className="size-3.5" strokeWidth={1.75} />
                      Verified buyer
                    </span>
                  ) : null}
                </p>
                {item.product ? (
                  <Link
                    className="mt-1 inline-block text-taupe underline decoration-taupe/30 underline-offset-4 hover:text-cocoa"
                    href={`/products/${item.product.slug}`}
                  >
                    {item.product.title}
                  </Link>
                ) : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
