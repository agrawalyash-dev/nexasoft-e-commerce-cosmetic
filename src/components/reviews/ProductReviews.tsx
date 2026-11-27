import React from 'react'

import { ReviewForm } from './ReviewForm'
import { ReviewList } from './ReviewList'
import { Stars } from './Stars'
import type { RatingSummary, ReviewPage } from './types'

type Props = {
  productID: number
  summary: RatingSummary
  firstPage: ReviewPage
}

/** "Ratings & reviews" section for the product page. Data is fetched by the page (server). */
export function ProductReviews({ productID, summary, firstPage }: Props) {
  const { averageRating, distribution, totalApprovedReviews: total } = summary

  return (
    <section
      aria-labelledby="reviews-heading"
      className="container scroll-mt-28 border-t border-line py-14 md:py-20"
      id="reviews"
    >
      <h2 className="font-display text-title text-cocoa" id="reviews-heading">
        Ratings &amp; reviews
      </h2>

      <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-16">
        <aside className="flex flex-col gap-8 lg:col-span-4">
          {total > 0 ? (
            <div>
              <div className="flex items-end gap-3">
                <span className="font-display text-5xl leading-none text-cocoa tabular">
                  {averageRating.toFixed(1)}
                </span>
                <span className="pb-1 text-taupe">out of 5</span>
              </div>
              <Stars className="mt-3" rating={averageRating} size="size-5" />
              <p className="mt-2 text-sm text-taupe">
                Based on {total} {total === 1 ? 'review' : 'reviews'}
              </p>

              <ul className="mt-6 flex flex-col gap-2">
                {(['5', '4', '3', '2', '1'] as const).map((star) => {
                  const count = distribution[star]
                  const pct = total ? Math.round((count / total) * 100) : 0
                  return (
                    <li className="flex items-center gap-3 text-sm" key={star}>
                      <span className="w-12 shrink-0 text-taupe">{star} star</span>
                      <span
                        aria-hidden
                        className="h-2 flex-1 overflow-hidden rounded-full bg-petal"
                      >
                        <span
                          className="block h-full rounded-full bg-rose"
                          style={{ width: `${pct}%` }}
                        />
                      </span>
                      <span className="w-10 shrink-0 text-right text-taupe tabular">
                        <span className="sr-only">
                          {count} {count === 1 ? 'review' : 'reviews'},{' '}
                        </span>
                        {pct}%
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : (
            <div>
              <Stars rating={0} size="size-5" />
              <p className="mt-3 text-cocoa">No reviews yet.</p>
              <p className="mt-1 text-sm text-taupe">Be the first to share what you think.</p>
            </div>
          )}

          <ReviewForm productID={productID} />
        </aside>

        <div className="lg:col-span-8">
          {firstPage.reviews.length ? (
            <ReviewList initial={firstPage} productID={productID} />
          ) : (
            <p className="rounded-xl border border-dashed border-line p-10 text-center text-taupe">
              Reviews from customers will show up here.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
