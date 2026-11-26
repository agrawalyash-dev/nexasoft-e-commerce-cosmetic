import type { Category, Media as MediaType, Product } from '@/payload-types'

import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import { getPriceRange } from '@/lib/productPrice'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import React from 'react'

type Props = {
  product: Partial<Product>
  className?: string
  /** Load the image eagerly (use for cards visible on first paint) */
  priority?: boolean
  sizes?: string
}

export const ProductGridItem: React.FC<Props> = ({
  product,
  className,
  priority,
  sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw',
}) => {
  const { gallery, title, slug } = product

  const images = (gallery || [])
    .map((item) => item?.image)
    .filter((image): image is MediaType => Boolean(image) && typeof image === 'object')

  const [first, second] = images

  const category = product.categories?.find(
    (item): item is Category => typeof item === 'object' && item !== null,
  )

  const price = getPriceRange(product)
  const optionCount =
    product.enableVariants && product.variants?.docs?.length ? product.variants.docs.length : 0
  const firstType = product.variantTypes?.find((type) => typeof type === 'object')
  const typeName = firstType && typeof firstType === 'object' ? firstType.name.toLowerCase() : ''
  const optionWord = /shade|colou?r/.test(typeName) ? 'shades' : 'options'

  const soldOut =
    !product.enableVariants && typeof product.inventory === 'number' && product.inventory <= 0

  return (
    <Link className={cn('group block', className)} href={`/products/${slug}`}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-petal">
        {first ? (
          <Media
            fill
            imgClassName={cn(
              'object-cover transition-[opacity,transform] duration-500 group-hover:scale-[1.02]',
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
            imgClassName="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            resource={second}
            size={sizes}
          />
        ) : null}

        {soldOut ? (
          <span className="absolute left-3 top-3 rounded-full bg-cocoa px-2.5 py-1 text-xs font-semibold text-ivory">
            Sold out
          </span>
        ) : optionCount > 1 ? (
          <span className="absolute left-3 top-3 rounded-full bg-ivory/90 px-2.5 py-1 text-xs font-semibold text-cocoa backdrop-blur">
            {optionCount} {optionWord}
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-col gap-0.5 md:mt-4">
        {category ? <p className="text-xs font-medium text-taupe">{category.title}</p> : null}
        <h3 className="line-clamp-2 text-[0.9375rem] font-semibold leading-snug text-cocoa decoration-cocoa/30 underline-offset-4 group-hover:underline md:text-base">
          {title}
        </h3>
        {price ? (
          <div className="mt-1 text-[0.9375rem] font-medium">
            {price.low === price.high ? (
              <Price amount={price.low} />
            ) : (
              <Price highestAmount={price.high} lowestAmount={price.low} />
            )}
          </div>
        ) : null}
      </div>
    </Link>
  )
}
