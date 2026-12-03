import type { ProductRating } from '@/components/reviews/ratings'
import type { Category, Homepage, Media as MediaType, Product } from '@/payload-types'

import { brand } from '@/brand'
import { Emphasis } from '@/components/Emphasis'
import { Media } from '@/components/Media'
import { formatPrice } from '@/lib/formatPrice'
import { getPriceRange } from '@/lib/productPrice'
import { cn } from '@/utilities/cn'
import {
  ArrowRight,
  ArrowUpRight,
  Droplets,
  FlaskConicalOff,
  Leaf,
  Sparkles,
  Star,
} from 'lucide-react'
import NextImage from 'next/image'
import Link from 'next/link'

import { HeroSeal } from './HeroSeal'

/** Small promises that float beside the hero photo. Only list what is true. */
const claims = [
  { label: '0% parabens', Icon: Droplets, position: '-right-1 top-[38%] lg:-right-6' },
  { label: '0% sulfates', Icon: FlaskConicalOff, position: 'left-0 top-[58%] lg:-left-10' },
]

const trustPoints = [
  { label: 'Toxin free', Icon: Leaf },
  { label: 'No parabens', Icon: Droplets },
  { label: 'No sulfates', Icon: FlaskConicalOff },
]

type Props = {
  homepage: Homepage | null
  /** Shown in the "Spotlight" card on the photo */
  product?: Partial<Product>
  rating?: ProductRating
  categories: Pick<Category, 'id' | 'slug' | 'title'>[]
}

const asMedia = (value: unknown): MediaType | undefined =>
  value && typeof value === 'object' ? (value as MediaType) : undefined

/** Words on the left, the hero photo in an arch on the right with a product spotlight card */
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

      <div className="container grid items-center gap-20 pb-12 pt-10 md:pb-16 md:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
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
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-6 text-[0.8125rem] font-medium text-cocoa">
            {trustPoints.map(({ label, Icon }) => (
              <li className="inline-flex items-center gap-2" key={label}>
                <span className="flex size-7 items-center justify-center rounded-full bg-petal">
                  <Icon className="size-3.5 text-gold" strokeWidth={2} />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Hero photo: Admin → Home page, otherwise public/images/hero.png */}
        <div className="relative order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[2rem] bg-petal shadow-soft">
            {heroImage ? (
              <Media
                fill
                imgClassName="object-cover"
                priority
                resource={heroImage}
                size="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <NextImage
                alt={brand.home.heroPhoto.alt}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                src={brand.home.heroPhoto.src}
              />
            )}
          </div>

          {/* Turning seal */}
          <HeroSeal className="absolute -left-2 top-6 size-24 rounded-full bg-ivory p-1 text-cocoa shadow-soft sm:size-28 lg:-left-8 lg:top-20" />

          {/* Floating claims */}
          <ul aria-label="What is not inside" className="pointer-events-none">
            {claims.map((claim, i) => (
              <li
                className={cn(
                  'hero-float absolute flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-2 text-[0.75rem] font-semibold text-cocoa shadow-soft backdrop-blur',
                  claim.position,
                )}
                key={claim.label}
                style={{ animationDelay: `${i * 1.4}s` }}
              >
                <claim.Icon className="size-3.5 text-gold" strokeWidth={2} />
                {claim.label}
              </li>
            ))}
          </ul>

          {/* Real rating of the spotlight product */}
          {rating && rating.count > 0 ? (
            <div className="absolute right-0 top-2 flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm shadow-soft backdrop-blur lg:-right-4 lg:top-10">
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
              className="group absolute -bottom-12 left-4 right-4 flex items-center gap-4 rounded-2xl bg-white/95 p-3 pr-4 shadow-soft backdrop-blur transition-transform hover:-translate-y-0.5 sm:right-auto sm:w-[22rem] lg:-bottom-14 lg:-left-10"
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
