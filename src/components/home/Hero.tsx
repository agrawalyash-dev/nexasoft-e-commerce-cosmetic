import type { Category, Homepage, Media as MediaType, Product } from '@/payload-types'
import type { ProductRating } from '@/components/reviews/ratings'

import { brand } from '@/brand'
import { Emphasis } from '@/components/Emphasis'
import { Media } from '@/components/Media'
import { formatPrice } from '@/lib/formatPrice'
import { getPriceRange } from '@/lib/productPrice'
import { ArrowRight, ArrowUpRight, Sparkles, Star } from 'lucide-react'
import NextImage from 'next/image'
import Link from 'next/link'
import React from 'react'

type Props = {
  homepage: Homepage | null
  /** Shown in the "Spotlight" card on the photo */
  product?: Partial<Product>
  rating?: ProductRating
  categories: Pick<Category, 'id' | 'slug' | 'title'>[]
}

const asMedia = (value: unknown): MediaType | undefined =>
  value && typeof value === 'object' ? (value as MediaType) : undefined

/** Words on the left, photo on the right with a product spotlight card */
export function Hero({ homepage, product, rating }: Props) {
  const eyebrow = homepage?.heroEyebrow || brand.home.heroEyebrow
  const title = homepage?.heroTitle || brand.home.heroTitle
  const text = homepage?.heroText || brand.home.heroText
  const secondary = brand.home.heroSecondaryLink

  const heroImage = asMedia(homepage?.heroImage)
  const productImage = asMedia(
    product?.gallery?.find((item) => typeof item?.image === 'object')?.image,
  )
  const price = product ? getPriceRange(product) : null

  return (
    <section className="relative isolate overflow-hidden bg-sand">
      {/* Soft blush glows */}
      <div
        aria-hidden
        className="absolute -right-32 -top-32 -z-10 size-[34rem] rounded-full bg-petal blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-40 left-1/3 -z-10 size-[28rem] rounded-full bg-white/70 blur-3xl"
      />

      <div className="container grid items-center gap-10 py-10 md:py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
        {/* Words */}
        <div className="order-2 max-w-xl lg:order-1">
          <p className="eyebrow flex items-center gap-2">
            <Sparkles className="size-3.5" strokeWidth={1.75} />
            {eyebrow}
          </p>
          <h1 className="mt-5 text-display text-balance text-cocoa md:mt-6">
            <Emphasis text={title} />
          </h1>
          <p className="mt-6 max-w-md text-base leading-[1.75] text-taupe md:text-[1.0625rem]">
            {text}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 md:mt-10">
            <Link
              className="group inline-flex h-14 items-center gap-3 rounded-full bg-cocoa px-8 text-[0.8125rem] font-semibold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-gold-deep"
              href="/shop"
            >
              Shop now
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-1"
                strokeWidth={2}
              />
            </Link>
            <Link
              className="border-b border-cocoa/30 pb-1 text-[0.9375rem] font-medium text-cocoa transition-colors hover:border-cocoa"
              href={secondary.href}
            >
              {secondary.label}
            </Link>
          </div>
        </div>

        {/* Photo */}
        <div className="relative order-1 lg:order-2">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-petal shadow-soft sm:aspect-[4/3] lg:aspect-[4/5] lg:rounded-t-[12rem]">
            {heroImage ? (
              <Media
                fill
                imgClassName="object-cover object-[38%_center]"
                priority
                resource={heroImage}
                size="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <NextImage
                alt={brand.home.heroPhoto.alt}
                className="object-cover object-[38%_center]"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                src={brand.home.heroPhoto.src}
              />
            )}
          </div>

          {/* Real rating of the spotlight product */}
          {rating && rating.count > 0 ? (
            <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm shadow-soft backdrop-blur lg:-right-4 lg:top-16">
              <Star className="size-4 fill-rose text-rose" strokeWidth={0} />
              <span className="font-bold text-cocoa tabular">{rating.average.toFixed(1)}</span>
              <span className="text-taupe tabular">
                {rating.count} {rating.count === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          ) : null}

          {/* Spotlight product */}
          {product?.slug ? (
            <Link
              className="group absolute bottom-4 left-4 right-4 flex items-center gap-4 rounded-2xl bg-white/95 p-3 pr-4 shadow-soft backdrop-blur transition-transform hover:-translate-y-0.5 sm:right-auto sm:w-[22rem] lg:-left-10 lg:bottom-12"
              href={`/products/${product.slug}`}
            >
              <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                {productImage ? (
                  <Media fill imgClassName="object-cover" resource={productImage} size="64px" />
                ) : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-gold">
                  Spotlight
                </span>
                <span className="mt-0.5 block truncate font-semibold text-cocoa">
                  {product.title}
                </span>
                {price ? (
                  <span className="text-sm font-bold text-cocoa tabular">
                    {price.low !== price.high ? 'From ' : ''}
                    {formatPrice(price.low)}
                  </span>
                ) : null}
              </span>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cocoa text-ivory transition-colors group-hover:bg-gold-deep">
                <ArrowUpRight className="size-4" strokeWidth={2} />
              </span>
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  )
}
