import { Media } from '@/components/Media'
import { OrderStatus } from '@/components/OrderStatus'
import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { Media as MediaType, Order, Product, Variant } from '@/payload-types'
import { formatDateTime } from '@/utilities/formatDateTime'
import Link from 'next/link'

type Props = {
  product: Product
  style?: 'compact' | 'default'
  variant?: Variant
  quantity?: number
  /**
   * Force all formatting to a particular currency.
   */
  currencyCode?: string
}

export const ProductItem: React.FC<Props> = ({
  product,
  style = 'default',
  quantity,
  variant,
  currencyCode,
}) => {
  const { title } = product

  const metaImage =
    product.meta?.image && typeof product.meta?.image !== 'string' ? product.meta.image : undefined

  const firstGalleryImage =
    typeof product.gallery?.[0]?.image !== 'string' ? product.gallery?.[0]?.image : undefined

  let image = firstGalleryImage || metaImage

  const isVariant = Boolean(variant) && typeof variant === 'object'

  if (isVariant) {
    const imageVariant = product.gallery?.find((item) => {
      if (!item.variantOption) return false
      const variantOptionID =
        typeof item.variantOption === 'object' ? item.variantOption.id : item.variantOption

      const hasMatch = variant?.options?.some((option) => {
        if (typeof option === 'object') return option.id === variantOptionID
        else return option === variantOptionID
      })

      return hasMatch
    })

    if (imageVariant && typeof imageVariant.image !== 'string') {
      image = imageVariant.image
    }
  }

  const itemPrice = variant?.priceInINR || product.priceInINR
  const itemURL = `/products/${product.slug}${variant ? `?variant=${variant.id}` : ''}`

  const optionLabel = variant?.options
    ?.map((option) => (typeof option === 'object' ? option.label : null))
    .filter(Boolean)
    .join(', ')

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-24 w-[4.75rem] shrink-0 overflow-hidden rounded-[3px] bg-petal">
        {image && typeof image !== 'string' && (
          <Media fill imgClassName="object-cover" resource={image} size="80px" />
        )}
      </div>
      <div className="flex min-w-0 grow items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <Link className="font-display text-lg leading-snug hover:underline" href={itemURL}>
            {title}
          </Link>
          {optionLabel ? <p className="text-sm text-taupe">{optionLabel}</p> : null}
          <p className="tabular text-sm text-taupe">Qty {quantity}</p>
        </div>

        {itemPrice && quantity ? (
          <Price amount={itemPrice * quantity} className="shrink-0 text-[0.9375rem] font-medium" />
        ) : null}
      </div>
    </div>
  )
}
