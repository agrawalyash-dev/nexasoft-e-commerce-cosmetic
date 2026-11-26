import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

type Props = {
  id: string
  title: string
  description?: string
  link?: { href: string; label: string }
}

/** Title on the left, optional link on the right, both on one line */
export function SectionHeader({ id, title, description, link }: Props) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6 md:mb-10">
      <div>
        <h2 className="text-title text-cocoa" id={id}>
          {title}
        </h2>
        {description ? <p className="mt-2 max-w-xl text-taupe">{description}</p> : null}
      </div>
      {link ? (
        <Link
          className="group mb-1 inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-cocoa"
          href={link.href}
        >
          <span className="underline decoration-cocoa/25 underline-offset-[6px] group-hover:decoration-cocoa">
            {link.label}
          </span>
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </Link>
      ) : null}
    </div>
  )
}
