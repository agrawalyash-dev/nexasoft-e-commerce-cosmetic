import { formatPrice } from '@/lib/formatPrice'
import { cn } from '@/utilities/cn'
import React from 'react'

type BaseProps = {
  className?: string
  as?: 'span' | 'p'
  /** Kept for compatibility. The store sells in INR only. */
  currencyCode?: string
  currencyCodeClassName?: string
}

type PriceFixed = {
  amount: number
  highestAmount?: never
  lowestAmount?: never
}

type PriceRange = {
  amount?: never
  highestAmount: number
  lowestAmount: number
}

type Props = BaseProps & (PriceFixed | PriceRange)

/** Prices are stored in paise. */
export const Price = ({ amount, className, highestAmount, lowestAmount, as = 'p' }: Props) => {
  const Element = as
  const classes = cn('tabular', className)

  if (typeof amount === 'number') {
    return <Element className={classes}>{formatPrice(amount)}</Element>
  }

  if (highestAmount && highestAmount !== lowestAmount) {
    return (
      <Element className={classes}>
        {formatPrice(lowestAmount)} – {formatPrice(highestAmount)}
      </Element>
    )
  }

  if (lowestAmount) {
    return <Element className={classes}>{formatPrice(lowestAmount)}</Element>
  }

  return null
}
