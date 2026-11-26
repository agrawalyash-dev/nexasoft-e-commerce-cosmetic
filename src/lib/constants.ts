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
