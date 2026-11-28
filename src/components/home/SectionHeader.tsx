import { cn } from '@/utilities/cn'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

type Props = {
  id: string
  title: string
  eyebrow?: string
  description?: string
  link?: { href: string; label: string }
  align?: 'left' | 'center'
  className?: string
}

/** Eyebrow + serif title, with an optional "view all" link */
export function SectionHeader({
  id,
  title,
  eyebrow,
  description,
  link,
  align = 'left',
  className,
}: Props) {
  const centered = align === 'center'

  return (
    <div
      className={cn(
        'mb-10 flex gap-6 md:mb-12',
        centered ? 'flex-col items-center text-center' : 'items-end justify-between',
        className,
      )}
    >
      <div className={cn(centered && 'flex flex-col items-center')}>
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <h2 className="text-title text-cocoa" id={id}>
          {title}
        </h2>
        {description ? (
          <p className={cn('mt-3 max-w-xl text-[0.9375rem] text-taupe', centered && 'mx-auto')}>
            {description}
          </p>
        ) : null}
      </div>
      {link ? (
        <Link
          className={cn(
            'group inline-flex shrink-0 items-center gap-2 border-b border-cocoa/25 pb-1 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-cocoa transition-colors hover:border-cocoa',
            !centered && 'mb-1 hidden sm:inline-flex',
          )}
          href={link.href}
        >
          {link.label}
          <ArrowRight
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </Link>
      ) : null}
    </div>
  )
}
