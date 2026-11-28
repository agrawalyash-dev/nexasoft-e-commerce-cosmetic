export type SortFilterItem = {
  reverse: boolean
  slug: null | string
  title: string
}

export const defaultSort: SortFilterItem = {
  slug: null,
  reverse: false,
  title: 'Name, A to Z',
}

export const sorting: SortFilterItem[] = [
  defaultSort,
  { slug: '-createdAt', reverse: true, title: 'Newest first' },
  { slug: 'priceInINR', reverse: false, title: 'Price, low to high' },
  { slug: '-priceInINR', reverse: true, title: 'Price, high to low' },
]

/** Price filters on the shop page. Amounts in paise. */
export const priceRanges = [
  { slug: 'under-500', label: 'Under ₹500', min: undefined, max: 49999 },
  { slug: '500-999', label: '₹500 – ₹999', min: 50000, max: 99999 },
  { slug: '1000-1999', label: '₹1,000 – ₹1,999', min: 100000, max: 199999 },
  { slug: '2000-plus', label: '₹2,000 & above', min: 200000, max: undefined },
] as const

export type PriceRangeSlug = (typeof priceRanges)[number]['slug']

/** Minimum-rating filters on the shop page */
export const ratingFilters = [4, 3] as const
