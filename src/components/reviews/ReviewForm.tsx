'use client'

import type { Review } from '@/payload-types'

import { useAuth } from '@/providers/Auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/utilities/cn'
import { Clock, PencilLine, Star, XCircle } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { Stars } from './Stars'

const MAX_TITLE = 200
const MAX_CONTENT = 5000
const API = `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/api/reviews`

const RATING_WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']

type Props = {
  productID: number
}

/** Pulls the message out of a Payload error response, whatever its shape. */
async function errorMessage(res: Response): Promise<string> {
  try {
    const body = await res.json()
    return body?.errors?.[0]?.message || body?.message || 'Could not save your review.'
  } catch {
    return 'Could not save your review.'
  }
}

export function ReviewForm({ productID }: Props) {
  const { user } = useAuth()
  const pathname = usePathname()

  const [existing, setExisting] = useState<Review | null>(null)
  const [loadingExisting, setLoadingExisting] = useState(false)
  const [editing, setEditing] = useState(false)

  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load the signed-in customer's own review (any status). Read access already limits
  // non-admins to approved reviews plus their own, so we filter to "mine" explicitly.
  useEffect(() => {
    if (!user?.id) {
      setExisting(null)
      return
    }

    const controller = new AbortController()
    const params = new URLSearchParams({
      depth: '0',
      limit: '1',
      'where[and][0][product][equals]': String(productID),
      'where[and][1][customer][equals]': String(user.id),
    })

    setLoadingExisting(true)
    fetch(`${API}?${params}`, { credentials: 'include', signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const review: Review | undefined = data?.docs?.[0]
        setExisting(review ?? null)
        if (review) {
          setRating(review.rating)
          setTitle(review.title || '')
          setContent(review.content || '')
        }
      })
      .catch(() => {})
      .finally(() => setLoadingExisting(false))

    return () => controller.abort()
  }, [productID, user?.id])

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (rating < 1) {
      setError('Choose a star rating.')
      return
    }

    setSubmitting(true)
    try {
      // Your submitReview endpoint creates the review, or updates the customer's existing one
      const res = await fetch(API, {
        body: JSON.stringify({
          product: productID,
          rating,
          title: title.trim(),
          content: content.trim(),
        }),
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })

      if (!res.ok) {
        setError(await errorMessage(res))
        return
      }

      const { doc } = (await res.json()) as { doc: Review }
      setExisting(doc)
      setEditing(false)
      toast.success(
        doc.status === 'approved'
          ? 'Your review has been updated.'
          : 'Thanks! Your review will appear once it has been approved.',
      )
    } catch {
      setError('Could not reach the store. Check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // ---------- Signed out ----------
  if (!user) {
    return (
      <div className="rounded-xl border border-line bg-card p-6">
        <p className="font-semibold text-cocoa">Tried this product?</p>
        <p className="mt-1 text-sm text-taupe">Sign in to share your rating and review.</p>
        <Button asChild className="mt-5" size="sm">
          <Link href={`/login?redirect=${encodeURIComponent(`${pathname}#reviews`)}`}>
            Sign in to write a review
          </Link>
        </Button>
      </div>
    )
  }

  if (loadingExisting) {
    return <div className="h-40 animate-pulse rounded-xl bg-petal" />
  }

  // ---------- Customer's own review, not being edited ----------
  if (existing && !editing) {
    const status = existing.status || 'pending'
    return (
      <div className="rounded-xl border border-line bg-card p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold text-cocoa">Your review</p>
          <StatusBadge status={status} />
        </div>
        <Stars className="mt-4" rating={existing.rating} />
        {existing.title ? <p className="mt-3 font-medium text-cocoa">{existing.title}</p> : null}
        {existing.content ? (
          <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm text-cocoa/85">
            {existing.content}
          </p>
        ) : null}
        <p className="mt-4 text-sm text-taupe">
          {status === 'pending'
            ? 'Only you can see this until it has been approved.'
            : status === 'rejected'
              ? 'This review was not published. You can edit it and send it again.'
              : 'Thanks for sharing your thoughts.'}
        </p>
        <Button className="mt-5" onClick={() => setEditing(true)} size="sm" variant="outline">
          <PencilLine strokeWidth={1.75} />
          Edit review
        </Button>
      </div>
    )
  }

  // ---------- Form (new review or editing) ----------
  const shown = hover || rating

  return (
    <form className="rounded-xl border border-line bg-card p-6" noValidate onSubmit={onSubmit}>
      <p className="font-semibold text-cocoa">{existing ? 'Edit your review' : 'Write a review'}</p>

      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-cocoa">Your rating</legend>
        <div className="mt-2 flex items-center gap-3">
          <div className="flex" onMouseLeave={() => setHover(0)} role="radiogroup">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                aria-checked={rating === value}
                aria-label={`${value} star${value > 1 ? 's' : ''}`}
                className="rounded p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-rose/40"
                key={value}
                onClick={() => setRating(value)}
                onMouseEnter={() => setHover(value)}
                role="radio"
                type="button"
              >
                <Star
                  className={cn(
                    'size-7 transition-colors',
                    value <= shown ? 'text-rose' : 'text-line',
                  )}
                  fill="currentColor"
                  strokeWidth={0}
                />
              </button>
            ))}
          </div>
          <span className="text-sm text-taupe">{RATING_WORDS[shown]}</span>
        </div>
      </fieldset>

      <div className="mt-5 flex flex-col gap-2">
        <Label htmlFor="review-title">Title (optional)</Label>
        <Input
          id="review-title"
          maxLength={MAX_TITLE}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Sum it up in a few words"
          value={title}
        />
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <Label htmlFor="review-content">Review (optional)</Label>
        <Textarea
          id="review-content"
          maxLength={MAX_CONTENT}
          onChange={(e) => setContent(e.target.value)}
          placeholder="How did it feel, look or work for you?"
          rows={5}
          value={content}
        />
        <p className="text-right text-xs text-taupe">
          {content.length}/{MAX_CONTENT}
        </p>
      </div>

      {error ? (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button loading={submitting} size="sm" type="submit">
          {existing ? 'Save changes' : 'Submit review'}
        </Button>
        {existing ? (
          <Button onClick={() => setEditing(false)} size="sm" type="button" variant="ghost">
            Cancel
          </Button>
        ) : null}
      </div>
      <p className="mt-4 text-xs text-taupe">Reviews are checked before they appear on the site.</p>
    </form>
  )
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'approved') {
    return (
      <span className="rounded-full bg-[#e6efe0] px-3 py-1 text-xs font-medium text-[#4d6a3f]">
        Published
      </span>
    )
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-1 text-xs font-medium text-destructive">
        <XCircle className="size-3.5" strokeWidth={1.75} />
        Not published
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-petal px-3 py-1 text-xs font-medium text-rose-deep">
      <Clock className="size-3.5" strokeWidth={1.75} />
      Awaiting approval
    </span>
  )
}
