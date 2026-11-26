'use client'

import type { Product } from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/cn'
import { useSearchParams } from 'next/navigation'
import { DefaultDocumentIDType } from 'payload'
import React, { useEffect } from 'react'

type Props = {
  gallery: NonNullable<Product['gallery']>
  title?: string
}

export const Gallery: React.FC<Props> = ({ gallery, title }) => {
  const searchParams = useSearchParams()
  const [current, setCurrent] = React.useState(0)

  // When a shade/variant is picked, jump to the image linked to it
  useEffect(() => {
    const values = Array.from(searchParams.values())
    if (!values.length) return

    const index = gallery.findIndex((item) => {
      if (!item.variantOption) return false
      const variantID: DefaultDocumentIDType =
        typeof item.variantOption === 'object' ? item.variantOption.id : item.variantOption
      return values.includes(String(variantID))
    })

    if (index !== -1) setCurrent(index)
  }, [searchParams, gallery])

  const active = gallery[current] ?? gallery[0]

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {gallery.length > 1 ? (
        <ul
          aria-label="Product images"
          className="no-scrollbar flex gap-2.5 overflow-x-auto md:w-20 md:flex-col"
        >
          {gallery.map((item, i) => {
            if (typeof item.image !== 'object') return null
            return (
              <li className="shrink-0" key={`${item.image.id}-${i}`}>
                <button
                  aria-current={i === current}
                  aria-label={`Show image ${i + 1}${title ? ` of ${title}` : ''}`}
                  className={cn(
                    'relative block aspect-[4/5] w-16 cursor-pointer overflow-hidden rounded-lg border-2 bg-petal transition md:w-20',
                    i === current
                      ? 'border-cocoa'
                      : 'border-transparent opacity-70 hover:opacity-100',
                  )}
                  onClick={() => setCurrent(i)}
                  type="button"
                >
                  <Media fill imgClassName="object-cover" resource={item.image} size="80px" />
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}

      <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-2xl bg-petal">
        {active && typeof active.image === 'object' ? (
          <Media
            fill
            imgClassName="object-cover"
            priority
            resource={active.image}
            size="(max-width: 1024px) 100vw, 55vw"
          />
        ) : null}
      </div>
    </div>
  )
}
