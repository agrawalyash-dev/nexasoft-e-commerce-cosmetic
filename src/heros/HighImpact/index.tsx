'use client'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import React, { useEffect } from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import { RichText } from '@/components/RichText'

export const HighImpactHero: React.FC<Page['hero']> = ({ links, media, richText }) => {
  const { setHeaderTheme } = useHeaderTheme()

  useEffect(() => {
    setHeaderTheme('dark')
  })

  return (
    <section
      className="relative flex min-h-[75vh] items-end overflow-hidden text-ivory"
      data-theme="dark"
    >
      {media && typeof media === 'object' && (
        <Media fill imgClassName="object-cover" priority resource={media} />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-cocoa/75 via-cocoa/25 to-transparent"
      />
      <div className="container relative z-10 pb-14 pt-32 md:pb-20">
        <div className="max-w-2xl [&_h1]:font-display [&_h1]:text-display [&_h2]:font-display [&_p]:text-lg [&_p]:text-ivory/85">
          {richText && (
            <RichText className="mb-8 text-ivory" data={richText} enableGutter={false} />
          )}
          {Array.isArray(links) && links.length > 0 && (
            <ul className="flex flex-wrap gap-3">
              {links.map(({ link }, i) => (
                <li key={i}>
                  <CMSLink {...link} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
