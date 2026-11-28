import { brand } from '@/brand'
import { Button } from '@/components/ui/button'
import { ArrowRight, Mail, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

/** Three steps, in order. Numbered because the order matters. */
export function Routine() {
  const { routine, routineTitle } = brand.home
  if (!routine.length) return null

  return (
    <section aria-labelledby="routine" className="bg-cocoa text-ivory">
      <div className="container py-16 md:py-24">
        <div className="mb-10 max-w-2xl md:mb-14">
          <p className="eyebrow text-rose-light">The ritual</p>
          <h2 className="mt-4 text-title" id="routine">
            {routineTitle}
          </h2>
        </div>
        <ol className="grid gap-px overflow-hidden rounded-2xl bg-ivory/10 md:grid-cols-3">
          {routine.map((step, i) => (
            <li className="flex flex-col bg-cocoa p-7 md:p-9" key={step.title}>
              <span
                aria-hidden="true"
                className="font-display text-[3.5rem] leading-none text-rose-light/80"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-6 text-subtitle">{step.title}</h3>
              <p className="mt-3 flex-1 text-[0.9375rem] leading-relaxed text-ivory/65">
                {step.text}
              </p>
              <Link
                className="group mt-7 inline-flex items-center gap-2 self-start border-b border-ivory/25 pb-1 text-[0.75rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-ivory"
                href={step.link.href}
              >
                {step.link.label}
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={2}
                />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Ingredients() {
  const { ingredients, ingredientsEyebrow, ingredientsText, ingredientsTitle } = brand.home
  if (!ingredients.length) return null

  return (
    <section aria-labelledby="ingredients" className="container py-16 md:py-24">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow">{ingredientsEyebrow}</p>
          <h2 className="mt-4 text-title text-cocoa" id="ingredients">
            {ingredientsTitle}
          </h2>
          <p className="mt-5 max-w-md text-[1.0625rem] leading-[1.8] text-taupe">
            {ingredientsText}
          </p>
        </div>
        <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:col-span-7">
          {ingredients.map((ingredient, i) => (
            <div className="bg-card p-6 md:p-7" key={ingredient.name}>
              <dt className="flex items-baseline gap-3">
                <span className="text-xs font-semibold text-gold tabular">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="font-display text-[1.625rem] leading-none text-cocoa">
                  {ingredient.name}
                </span>
              </dt>
              <dd className="mt-3 text-[0.9375rem] leading-relaxed text-taupe">
                {ingredient.note}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function HelpBanner() {
  const { helpText, helpTitle } = brand.home

  return (
    <section className="container pb-14 md:pb-20">
      <div className="flex flex-col gap-6 rounded-2xl bg-cocoa p-6 text-ivory sm:p-8 md:flex-row md:items-center md:justify-between md:p-10 lg:px-12">
        <div className="flex items-start gap-4 md:gap-5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ivory/10">
            <MessageCircle className="size-5" strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="text-subtitle">{helpTitle}</h2>
            <p className="mt-1.5 max-w-xl text-[0.9375rem] leading-relaxed text-ivory/70">
              {helpText}
            </p>
          </div>
        </div>
        <Button
          asChild
          className="w-full shrink-0 bg-ivory text-cocoa hover:bg-petal md:w-auto"
          size="lg"
        >
          <a href={`mailto:${brand.email}?subject=Help%20me%20choose%20a%20routine`}>
            <Mail className="size-4" strokeWidth={2} />
            Email us
          </a>
        </Button>
      </div>
    </section>
  )
}
