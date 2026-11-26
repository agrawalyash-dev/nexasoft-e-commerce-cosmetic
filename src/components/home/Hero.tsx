import type { Category, Media as MediaType, Product } from '@/payload-types'

import { brand } from '@/brand'
import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { getPriceRange } from '@/lib/productPrice'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

type Props = {
  product?: Partial<Product>
  categories: Pick<Category, 'id' | 'slug' | 'title'>[]
}

export function Hero({ product, categories }: Props) {
  const image = product?.gallery?.find((item) => typeof item?.image === 'object')?.image as
    MediaType | undefined
  const price = product ? getPriceRange(product) : null

  const findCategory = (name: string) =>
    categories.find((category) => category.title.toLowerCase().includes(name))

  const primary = findCategory('skin') || categories[0]
  const secondary = findCategory('makeup') || categories.find((c) => c.id !== primary?.id)

  return (
    <section className="container grid items-center gap-8 pb-12 pt-8 md:gap-10 md:pb-16 md:pt-12 lg:grid-cols-2 lg:gap-16 lg:pb-20">
      <div className="max-w-xl">
        <h1 className="text-display text-balance text-cocoa">{brand.home.heroTitle}</h1>
        <p className="mt-5 text-base leading-relaxed text-taupe md:mt-6 md:text-lg">
          {brand.home.heroText}
        </p>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap md:mt-9">
          <Button asChild className="px-6" size="lg">
            <Link href={primary ? `/shop?category=${primary.slug}` : '/shop'}>
              {primary ? `Shop ${primary.title.toLowerCase()}` : 'Shop all'}
            </Link>
          </Button>
          <Button asChild className="px-6" size="lg" variant="outline">
            <Link href={secondary ? `/shop?category=${secondary.slug}` : '/shop'}>
              {secondary ? `Shop ${secondary.title.toLowerCase()}` : 'Browse all'}
            </Link>
          </Button>
        </div>
        <Link
          className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-cocoa"
          href="/shop"
        >
          <span className="underline decoration-cocoa/25 underline-offset-[6px] group-hover:decoration-cocoa">
            See all products
          </span>
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </Link>
      </div>

      <div className="relative">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-petal sm:aspect-[4/3] lg:aspect-auto lg:h-[min(72vh,620px)]">
          {image ? (
            <Media
              fill
              imgClassName="object-cover"
              priority
              resource={image}
              size="(max-width: 1024px) 100vw, 50vw"
            />
          ) : null}
        </div>

        {product?.slug ? (
          <Link
            className="group absolute bottom-3 left-3 right-3 flex items-center justify-between gap-4 rounded-xl bg-ivory/95 p-3 pl-4 shadow-[0_8px_30px_rgba(43,32,28,0.10)] backdrop-blur sm:bottom-5 sm:left-5 sm:right-auto sm:min-w-[20rem]"
            href={`/products/${product.slug}`}
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-taupe">In the spotlight</p>
              <p className="truncate font-semibold">{product.title}</p>
              {price ? (
                price.low === price.high ? (
                  <Price amount={price.low} className="text-sm" />
                ) : (
                  <Price className="text-sm" highestAmount={price.high} lowestAmount={price.low} />
                )
              ) : null}
            </div>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-cocoa text-ivory transition-colors group-hover:bg-rose-deep">
              <ArrowUpRight className="size-[1.1rem]" strokeWidth={2} />
              <span className="sr-only">View {product.title}</span>
            </span>
          </Link>
        ) : null}
      </div>
    </section>
  )
}
