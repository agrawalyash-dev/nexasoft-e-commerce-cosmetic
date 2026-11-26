import type { Product } from '@/payload-types'

/** Lowest and highest price of a product, looking at its variants when it has them (paise). */
export const getPriceRange = (product: Partial<Product>): { low: number; high: number } | null => {
  const variantPrices =
    product.enableVariants && product.variants?.docs?.length
      ? product.variants.docs
          .map((variant) => (typeof variant === 'object' ? variant?.priceInINR : undefined))
          .filter((price): price is number => typeof price === 'number')
      : []

  if (variantPrices.length) {
    return { low: Math.min(...variantPrices), high: Math.max(...variantPrices) }
  }

  return typeof product.priceInINR === 'number'
    ? { low: product.priceInINR, high: product.priceInINR }
    : null
}
