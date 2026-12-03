import type { Metadata } from 'next'

import { brand } from '@/brand'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description: brand.tagline,
  images: [
    {
      url: '/og-image.jpg',
      width: 1200,
      height: 630,
    },
  ],
  siteName: brand.name,
  title: `${brand.name} | ${brand.tagline}`,
}

export const mergeOpenGraph = (og?: Partial<Metadata['openGraph']>): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
