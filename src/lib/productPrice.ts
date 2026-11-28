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

/**
 * MRP and saving for the "₹999 ₹799 20% off" display. Only returned when the MRP set in
 * the admin is actually higher than the lowest selling price.
 */
export const getSaving = (
  product: Partial<Product>,
  price: { low: number } | null,
): { mrp: number; percent: number } | null => {
  const mrp = product.compareAtPriceInINR
  if (!price || typeof mrp !== 'number' || mrp <= price.low) return null

  const percent = Math.round(((mrp - price.low) / mrp) * 100)
  return percent >= 1 ? { mrp, percent } : null
}

export const BADGE_LABELS: Record<NonNullable<Product['badge']>, string> = {
  bestseller: 'Bestseller',
  new: 'New',
  trending: 'Trending',
  limited: 'Limited edition',
  award: 'Award winner',
}
