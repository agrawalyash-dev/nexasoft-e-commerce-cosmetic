'use client'

import { brand } from '@/brand'
import { Emphasis } from '@/components/Emphasis'
import { ArrowRight, Check, Loader2, Mail } from 'lucide-react'
import React, { useState, useTransition } from 'react'

import { subscribe } from './actions'

export function Newsletter() {
  const [isPending, startTransition] = useTransition()
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { eyebrow, title, text } = brand.newsletter

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError(null)
    startTransition(async () => {
      const result = await subscribe(data)
      if (result.ok) setDone(true)
      else setError(result.error)
    })
  }

  return (
    <section aria-labelledby="newsletter" className="border-t border-line bg-ivory">
      <div className="container flex flex-col items-center py-16 text-center md:py-20">
        <Mail className="size-6 text-gold" strokeWidth={1.25} />
        <p className="eyebrow mt-4">{eyebrow}</p>
        <h2 className="mt-3 text-title text-cocoa" id="newsletter">
          <Emphasis text={title} />
        </h2>
        <p className="mt-4 max-w-lg text-[0.9375rem] text-taupe">{text}</p>

        {done ? (
          <p
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-sand px-5 py-3 text-sm font-semibold text-cocoa"
            role="status"
          >
            <Check className="size-4 text-leaf" strokeWidth={2} />
            You are on the list. Welcome!
          </p>
        ) : (
          <form className="relative mt-8 w-full max-w-md" noValidate onSubmit={onSubmit}>
            <input name="source" type="hidden" value="footer" />
            <div aria-hidden className="absolute -left-[9999px]">
              <input autoComplete="off" name="company" tabIndex={-1} type="text" />
            </div>
            <div className="flex items-center border-b border-cocoa/30 focus-within:border-cocoa">
              <label className="sr-only" htmlFor="newsletter-email">
                Email address
              </label>
              <input
                aria-describedby={error ? 'newsletter-error' : undefined}
                aria-invalid={Boolean(error)}
                autoComplete="email"
                className="h-12 min-w-0 flex-1 bg-transparent text-[0.9375rem] text-cocoa outline-none placeholder:text-taupe/70 focus-visible:outline-none"
                id="newsletter-email"
                inputMode="email"
                name="email"
                placeholder="Enter your email address"
                required
                type="email"
              />
              <button
                className="inline-flex h-12 shrink-0 items-center gap-2 pl-4 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-cocoa disabled:opacity-50"
                disabled={isPending}
                type="submit"
              >
                Subscribe
                {isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <ArrowRight className="size-3.5" strokeWidth={2} />
                )}
              </button>
            </div>
            {error ? (
              <p
                className="mt-3 text-left text-sm text-destructive"
                id="newsletter-error"
                role="alert"
              >
                {error}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  )
}
