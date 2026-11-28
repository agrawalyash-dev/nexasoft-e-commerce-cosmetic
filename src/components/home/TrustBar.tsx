import { brand } from '@/brand'
import { promiseIcons } from '@/components/product/promiseIcons'
import { Leaf } from 'lucide-react'
import React from 'react'

/** The store promises from src/brand.ts, as a slim strip under the hero */
export function TrustBar() {
  if (!brand.promises.length) return null

  return (
    <section aria-label="Why shop with us" className="border-y border-line bg-card">
      <ul className="container grid grid-cols-2 gap-x-4 gap-y-5 py-6 md:flex md:justify-between md:py-7">
        {brand.promises.slice(0, 4).map((promise) => {
          const Icon = promiseIcons[promise.icon] || Leaf
          return (
            <li className="flex items-center gap-3" key={promise.title}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sand text-gold-deep">
                <Icon className="size-[1.1rem]" strokeWidth={1.5} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-cocoa">{promise.title}</span>
                <span className="hidden text-xs text-taupe sm:block">{promise.text}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
