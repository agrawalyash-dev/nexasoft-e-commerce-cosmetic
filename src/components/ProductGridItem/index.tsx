import type { Category, Media as MediaType, Product } from '@/payload-types'
import type { ProductRating } from '@/components/reviews/ratings'

import { Media } from '@/components/Media'
import { QuickAdd } from '@/components/product/QuickAdd'
import { WishlistButton } from '@/components/product/WishlistButton'
import { formatPrice } from '@/lib/formatPrice'
import { BADGE_LABELS, getPriceRange, getSaving } from '@/lib/productPrice'
import { cn } from '@/utilities/cn'
import { Star } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

type Props = {
  product: Partial<Product>
  /** Average approved rating, from getProductRatings() */
  rating?: ProductRating
  className?: string
  /** Load the image eagerly (use for cards visible on first paint) */
  priority?: boolean
  sizes?: string
  /** Hide the add-to-bag button (e.g. very narrow rows) */
  hideAction?: boolean
}

export const ProductGridItem: React.FC<Props> = ({
  product,
  rating,
  className,
  priority,
  sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw',
  hideAction,
}) => {
  const { gallery, title = '', slug = '', id } = product

  const images = (gallery || [])
    .map((item) => item?.image)
    .filter((image): image is MediaType => Boolean(image) && typeof image === 'object')

  const [first, second] = images

  const category = product.categories?.find(
    (item): item is Category => typeof item === 'object' && item !== null,
  )

  const price = getPriceRange(product)
  const saving = getSaving(product, price)
  const hasVariants = Boolean(product.enableVariants && product.variants?.docs?.length)
  const optionCount = hasVariants ? product.variants!.docs!.length : 0
  const firstType = product.variantTypes?.find((type) => typeof type === 'object')
  const typeName = firstType && typeof firstType === 'object' ? firstType.name.toLowerCase() : ''
  const isShade = /shade|colou?r/.test(typeName)

  const soldOut = hasVariants
    ? !product.variants!.docs!.some(
        (variant) => typeof variant === 'object' && (variant?.inventory ?? 0) > 0,
      )
    : typeof product.inventory === 'number' && product.inventory <= 0

  const href = `/products/${slug}`
  const badge = product.badge ? BADGE_LABELS[product.badge] : null

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line/80 bg-card transition-shadow duration-300 hover:shadow-soft',
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        <Link aria-label={title} className="absolute inset-0" href={href} tabIndex={-1}>
          {first ? (
            <Media
              fill
              imgClassName={cn(
                'object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-[1.04]',
                second && 'group-hover:opacity-0',
              )}
              priority={priority}
              resource={first}
              size={sizes}
            />
          ) : null}
          {second ? (
            <Media
              fill
              imgClassName="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              resource={second}
              size={sizes}
            />
          ) : null}
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {soldOut ? (
            <span className="rounded-full bg-white/95 px-3 py-1 text-[0.625rem] font-bold uppercase tracking-[0.16em] text-taupe">
              Sold out
            </span>
          ) : badge ? (
            <span className="rounded-full bg-cocoa px-3 py-1 text-[0.625rem] font-bold uppercase tracking-[0.16em] text-ivory">
              {badge}
            </span>
          ) : (
            <span />
          )}
          {typeof id === 'number' ? (
            <WishlistButton className="pointer-events-auto" productID={id} title={title} />
          ) : null}
        </div>

        {saving && !soldOut ? (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[0.6875rem] font-bold text-leaf">
            {saving.percent}% OFF
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4 md:p-5">
        <p className="truncate text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-gold">
          {category?.title || ' '}
          {optionCount > 1 ? (
            <span className="text-taupe">
              {' '}
              · {optionCount} {isShade ? 'shades' : 'options'}
            </span>
          ) : null}
        </p>

        <h3 className="mt-1.5 line-clamp-2 min-h-[2.6em] text-[0.9375rem] font-semibold leading-snug text-cocoa md:text-base">
          <Link
            className="hover:underline hover:decoration-cocoa/30 hover:underline-offset-4"
            href={href}
          >
            {title}
          </Link>
        </h3>

        <div className="mt-2 flex h-5 items-center gap-1.5 text-[0.8125rem]">
          {rating && rating.count > 0 ? (
            <>
              <Star className="size-3.5 fill-rose text-rose" strokeWidth={0} />
              <span className="font-semibold text-cocoa tabular">{rating.average.toFixed(1)}</span>
              <span className="text-taupe tabular">
                ({rating.count} {rating.count === 1 ? 'review' : 'reviews'})
              </span>
            </>
          ) : null}
        </div>

        {price ? (
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2 tabular">
            <span className="text-[1.0625rem] font-bold text-cocoa">
              {price.low !== price.high ? 'From ' : ''}
              {formatPrice(price.low)}
            </span>
            {saving ? (
              <>
                <s className="text-[0.8125rem] text-taupe/80">{formatPrice(saving.mrp)}</s>
                <span className="text-[0.8125rem] font-semibold text-leaf">
                  {saving.percent}% off
                </span>
              </>
            ) : null}
          </p>
        ) : null}

        {!hideAction && typeof id === 'number' ? (
          <div className="mt-auto pt-4">
            <QuickAdd
              needsChoice={hasVariants}
              optionWord={isShade ? 'shade' : 'option'}
              productID={id}
              slug={slug}
              soldOut={soldOut}
            />
          </div>
        ) : null}
      </div>
    </article>
  )
}
