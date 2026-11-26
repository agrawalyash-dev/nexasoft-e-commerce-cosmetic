import { INR } from './currency'

const withPaise = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: INR.code,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const wholeRupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: INR.code,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

/** 189900 (paise) → "₹1,899". Shows paise only when there are some: 189950 → "₹1,899.50" */
export const formatPrice = (amountInPaise: number): string => {
  const rupees = amountInPaise / Math.pow(10, INR.decimals)
  return Number.isInteger(rupees) ? wholeRupees.format(rupees) : withPaise.format(rupees)
}
