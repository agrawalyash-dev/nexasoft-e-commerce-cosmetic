'use client'

import { Button } from '@/components/ui/button'
import { BadgeCheck } from 'lucide-react'
import React, { useState, useTransition } from 'react'

import { loadMoreReviews } from './actions'
import { Stars } from './Stars'
import type { PublicReview, ReviewPage } from './types'

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

type Props = {
  productID: number
  initial: ReviewPage
}

export function ReviewList({ productID, initial }: Props) {
  const [reviews, setReviews] = useState<PublicReview[]>(initial.reviews)
  const [nextPage, setNextPage] = useState<number | null>(
    initial.hasNextPage ? initial.nextPage : null,
  )
  const [isPending, startTransition] = useTransition()

  const showMore = () => {
    if (!nextPage) return
    startTransition(async () => {
      const result = await loadMoreReviews(productID, nextPage)
      setReviews((current) => {
        const seen = new Set(current.map((review) => review.id))
        return [...current, ...result.reviews.filter((review) => !seen.has(review.id))]
      })
      setNextPage(result.hasNextPage ? result.nextPage : null)
    })
  }

  if (!reviews.length) return null

  return (
    <div>
      <ul className="divide-y divide-line border-y border-line">
        {reviews.map((review) => (
          <li className="py-7" key={review.id}>
            <article>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Stars rating={review.rating} />
                {review.title ? <h3 className="font-semibold text-cocoa">{review.title}</h3> : null}
              </div>

              {review.content ? (
                <p className="mt-3 whitespace-pre-line leading-relaxed text-cocoa/90">
                  {review.content}
                </p>
              ) : null}

              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-taupe">
                <span className="font-medium text-cocoa">{review.authorName}</span>
                {review.verifiedPurchase ? (
                  <span className="inline-flex items-center gap-1 text-[#5d7a4e]">
                    <BadgeCheck className="size-4" strokeWidth={1.75} />
                    Verified purchase
                  </span>
                ) : null}
                <time dateTime={review.createdAt}>
                  {dateFormat.format(new Date(review.createdAt))}
                </time>
              </p>
            </article>
          </li>
        ))}
      </ul>

      {nextPage ? (
        <div className="mt-8 flex justify-center">
          <Button loading={isPending} onClick={showMore} size="sm" variant="outline">
            Show more reviews
          </Button>
        </div>
      ) : null}
    </div>
  )
}
