import { brand } from '@/brand'
import { Button } from '@/components/ui/button'
import { ArrowRight, Mail, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

/** Three steps, in order. Numbered because the order matters. */
export function Routine() {
  const { routine, routineTitle } = brand.home

  return (
    <section aria-labelledby="routine" className="bg-petal">
      <div className="container py-14 md:py-20">
        <h2 className="mb-8 text-title text-cocoa md:mb-10" id="routine">
          {routineTitle}
        </h2>
        <ol className="grid gap-4 md:grid-cols-3 md:gap-5">
          {routine.map((step, i) => (
            <li className="flex flex-col rounded-2xl bg-ivory p-5 md:p-7" key={step.title}>
              <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-5">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rose text-sm font-bold text-white"
                >
                  {i + 1}
                </span>
                <h3 className="text-subtitle text-cocoa">{step.title}</h3>
              </div>
              <p className="mt-2 flex-1 text-[0.9375rem] leading-relaxed text-taupe">{step.text}</p>
              <Link
                className="group mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-cocoa"
                href={step.link.href}
              >
                <span className="underline decoration-cocoa/25 underline-offset-[6px] group-hover:decoration-cocoa">
                  {step.link.label}
                </span>
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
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
  const { ingredients, ingredientsText, ingredientsTitle } = brand.home

  return (
    <section aria-labelledby="ingredients" className="container py-14 md:py-20">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <h2 className="text-title text-cocoa" id="ingredients">
            {ingredientsTitle}
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-taupe md:text-lg">{ingredientsText}</p>
        </div>
        <dl className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
          {ingredients.map((ingredient) => (
            <div className="rounded-xl border border-line bg-card p-5" key={ingredient.name}>
              <dt className="flex items-center gap-2.5 font-semibold text-cocoa">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-rose" />
                {ingredient.name}
              </dt>
              <dd className="mt-1.5 text-[0.9375rem] leading-relaxed text-taupe">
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
