import type { Category, Media, Product } from '@/payload-types'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { ProductRow } from '@/components/home/ProductRow'
import { Gallery } from '@/components/product/Gallery'
import { ProductDescription } from '@/components/product/ProductDescription'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React, { Suspense } from 'react'
import { ChevronRight } from 'lucide-react'
import { Metadata } from 'next'

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery = product.gallery?.filter((item) => typeof item.image === 'object') || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const canIndex = product._status === 'published'

  const seoImage = metaImage || (gallery.length ? (gallery[0]?.image as Media) : undefined)

  return {
    description: product.meta?.description || '',
    openGraph: seoImage?.url
      ? {
          images: [
            {
              alt: seoImage?.alt,
              height: seoImage.height!,
              url: seoImage?.url,
              width: seoImage.width!,
            },
          ],
        }
      : null,
    robots: {
      follow: canIndex,
      googleBot: {
        follow: canIndex,
        index: canIndex,
      },
      index: canIndex,
    },
    title: product.meta?.title || product.title,
  }
}

export default async function ProductPage({ params }: Args) {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery =
    product.gallery
      ?.filter((item) => typeof item.image === 'object')
      .map((item) => ({
        ...item,
        image: item.image as Media,
      })) || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const hasStock = product.enableVariants
    ? product?.variants?.docs?.some((variant) => {
        if (typeof variant !== 'object') return false
        return variant.inventory && variant?.inventory > 0
      })
    : product.inventory! > 0

  let price = product.priceInINR

  if (product.enableVariants && product?.variants?.docs?.length) {
    price = product?.variants?.docs?.reduce((acc, variant) => {
      if (typeof variant === 'object' && variant?.priceInINR && acc && variant?.priceInINR > acc) {
        return variant.priceInINR
      }
      return acc
    }, price)
  }

  const productJsonLd = {
    name: product.title,
    '@context': 'https://schema.org',
    '@type': 'Product',
    description: product.description,
    image: metaImage?.url,
    offers: {
      '@type': 'AggregateOffer',
      availability: hasStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      price: typeof price === 'number' ? price / 100 : undefined,
      priceCurrency: 'INR',
    },
  }

  const category = product.categories?.find(
    (item): item is Category => typeof item === 'object' && item !== null,
  )

  const related = await getRelatedProducts(product, category)

  return (
    <React.Fragment>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
        type="application/ld+json"
      />
      <div className="container pb-16 pt-6 md:pt-8">
        <nav aria-label="Breadcrumb" className="mb-6 md:mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-taupe">
            <li>
              <Link className="hover:text-cocoa" href="/shop">
                Shop
              </Link>
            </li>
            {category ? (
              <>
                <li aria-hidden="true">
                  <ChevronRight className="size-3.5" strokeWidth={1.5} />
                </li>
                <li>
                  <Link className="hover:text-cocoa" href={`/shop?category=${category.slug}`}>
                    {category.title}
                  </Link>
                </li>
              </>
            ) : null}
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" strokeWidth={1.5} />
            </li>
            <li aria-current="page" className="text-cocoa">
              {product.title}
            </li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          <div className="lg:col-span-7">
            <Suspense fallback={<div className="aspect-[4/5] w-full rounded-[3px] bg-petal" />}>
              {Boolean(gallery?.length) && <Gallery gallery={gallery} title={product.title} />}
            </Suspense>
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <ProductDescription product={product} />
            </div>
          </div>
        </div>
      </div>

      {product.layout?.length ? <RenderBlocks blocks={product.layout} /> : <></>}

      <ProductRow
        id="related"
        link={
          category
            ? {
                href: `/shop?category=${category.slug}`,
                label: `More ${category.title.toLowerCase()}`,
              }
            : undefined
        }
        products={related}
        title="You may also like"
      />
    </React.Fragment>
  )
}

async function getRelatedProducts(product: Product, category?: Category) {
  const chosen =
    product.relatedProducts?.filter(
      (item): item is Product => typeof item === 'object' && item !== null,
    ) ?? []

  if (chosen.length >= 4) return chosen.slice(0, 4)

  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'products',
    depth: 1,
    draft: false,
    limit: 4 - chosen.length,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      gallery: true,
      categories: true,
      priceInINR: true,
      enableVariants: true,
      variants: true,
      variantTypes: true,
      inventory: true,
    },
    where: {
      and: [
        { _status: { equals: 'published' } },
        { id: { not_in: [product.id, ...chosen.map((item) => item.id)] } },
        ...(category ? [{ categories: { contains: category.id } }] : []),
      ],
    },
  })

  return [...chosen, ...result.docs]
}

const queryProductBySlug = async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'products',
    depth: 3,
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      and: [
        {
          slug: {
            equals: slug,
          },
        },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    populate: {
      variants: {
        title: true,
        priceInINR: true,
        inventory: true,
        options: true,
      },
    },
  })

  return result.docs?.[0] || null
}
