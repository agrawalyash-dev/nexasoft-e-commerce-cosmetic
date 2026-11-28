import type { Homepage, Media as MediaType } from '@/payload-types'

import { brand } from '@/brand'
import { Emphasis } from '@/components/Emphasis'
import { Media } from '@/components/Media'
import { ArrowRight } from 'lucide-react'
import NextImage from 'next/image'
import Link from 'next/link'
import React from 'react'

/** Brand story: photo on one side, words on the other */
export function Story({ homepage }: { homepage: Homepage | null }) {
  const image =
    homepage?.storyImage && typeof homepage.storyImage === 'object'
      ? (homepage.storyImage as MediaType)
      : undefined
  const title = homepage?.storyTitle || brand.home.storyTitle
  const text = homepage?.storyText || brand.home.storyText
  const { storyEyebrow, storyLink } = brand.home

  return (
    <section aria-labelledby="our-story" className="grid bg-sand lg:grid-cols-2">
      <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[40rem]">
        {image ? (
          <Media
            fill
            imgClassName="object-cover"
            resource={image}
            size="(max-width: 1024px) 100vw, 50vw"
          />
        ) : (
          <NextImage
            alt={brand.home.storyPhoto.alt}
            className="object-cover"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            src={brand.home.storyPhoto.src}
          />
        )}
      </div>
      <div className="flex items-center px-6 py-16 sm:px-12 md:py-20 lg:px-16 xl:px-24">
        <div className="max-w-xl">
          <p className="eyebrow">{storyEyebrow}</p>
          <h2 className="mt-5 scroll-mt-32 text-title text-cocoa" id="our-story">
            <Emphasis text={title} />
          </h2>
          <p className="mt-6 text-[1.0625rem] leading-[1.8] text-taupe">{text}</p>
          <Link
            className="group mt-9 inline-flex items-center gap-3 border-b border-cocoa/30 pb-1.5 text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-cocoa transition-colors hover:border-cocoa"
            href={storyLink.href}
          >
            {storyLink.label}
            <ArrowRight
              className="size-3.5 transition-transform group-hover:translate-x-1"
              strokeWidth={2}
            />
          </Link>
        </div>
      </div>
    </section>
  )
}
