'use client'
import { Product, Variant } from '@/payload-types'
import { useSearchParams } from 'next/navigation'
import { Check, CircleAlert, Clock } from 'lucide-react'
import { useMemo } from 'react'

type Props = {
  product: Product
}

export const StockIndicator: React.FC<Props> = ({ product }) => {
  const searchParams = useSearchParams()

  const variants = product.variants?.docs || []

  const selectedVariant = useMemo<Variant | undefined>(() => {
    if (product.enableVariants && variants.length) {
      const variantId = searchParams.get('variant')
      const validVariant = variants.find((variant) => {
        if (typeof variant === 'object') {
          return String(variant.id) === variantId
        }
        return String(variant) === variantId
      })

      if (validVariant && typeof validVariant === 'object') {
        return validVariant
      }
    }

    return undefined
  }, [product.enableVariants, searchParams, variants])

  const stockQuantity = useMemo(() => {
    if (product.enableVariants) {
      if (selectedVariant) {
        return selectedVariant.inventory || 0
      }
    }
    return product.inventory || 0
  }, [product.enableVariants, selectedVariant, product.inventory])

  if (product.enableVariants && !selectedVariant) {
    return null
  }

  if (!stockQuantity) {
    return (
      <p className="flex items-center gap-2 text-sm text-destructive">
        <CircleAlert className="size-4" strokeWidth={1.75} />
        Out of stock
      </p>
    )
  }

  if (stockQuantity < 10) {
    return (
      <p className="flex items-center gap-2 text-sm text-rose-deep">
        <Clock className="size-4" strokeWidth={1.75} />
        Only {stockQuantity} left
      </p>
    )
  }

  return (
    <p className="flex items-center gap-2 text-sm text-taupe">
      <Check className="size-4 text-[#5f7a58]" strokeWidth={2} />
      In stock and ready to ship
    </p>
  )
}
