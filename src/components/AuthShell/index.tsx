import { brand } from '@/brand'
import { cn } from '@/utilities/cn'
import { MapPin, Package, Zap, type LucideIcon } from 'lucide-react'
import React from 'react'

type Props = {
  title: string
  description?: React.ReactNode
  children: React.ReactNode
  /** Heading on the side panel (desktop only) */
  aside?: string
  className?: string
}

const benefits: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: Package, title: 'Track every order', text: 'See where your order is, any time.' },
  { Icon: MapPin, title: 'Saved addresses', text: 'No retyping your address at checkout.' },
  { Icon: Zap, title: 'Faster checkout', text: 'Your details are filled in for you.' },
]

/** Two-column frame used by log in, create account, password reset and order lookup. */
export function AuthShell({ title, description, children, aside, className }: Props) {
  return (
    <div className="container grid gap-10 py-10 md:py-14 lg:grid-cols-2 lg:gap-16">
      <div
        className={cn('mx-auto flex w-full max-w-md flex-col justify-center lg:order-2', className)}
      >
        <h1 className="text-title text-cocoa">{title}</h1>
        {description ? <div className="mt-2 text-taupe">{description}</div> : null}
        <div className="mt-8">{children}</div>
      </div>

      <aside className="hidden flex-col justify-center rounded-2xl bg-petal p-10 lg:order-1 lg:flex xl:p-14">
        <p className="max-w-sm text-[1.75rem] font-bold leading-tight tracking-[-0.03em] text-cocoa">
          {aside || `Welcome to ${brand.name}`}
        </p>
        <ul className="mt-10 flex flex-col gap-6">
          {benefits.map(({ Icon, title: benefit, text }) => (
            <li className="flex items-center gap-4" key={benefit}>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ivory text-rose-deep">
                <Icon className="size-5" strokeWidth={1.75} />
              </span>
              <span>
                <span className="block font-semibold text-cocoa">{benefit}</span>
                <span className="block text-sm text-taupe">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
