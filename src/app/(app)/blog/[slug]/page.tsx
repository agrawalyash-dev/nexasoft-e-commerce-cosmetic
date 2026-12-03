import type { Metadata } from 'next'
import type { Post, Product } from '@/payload-types'

import { brand } from '@/brand'
import {
  asMedia,
  formatPostDate,
  getPosts,
  postExcerpt,
  readingMinutes,
} from '@/components/blog/data'
import { PostCard } from '@/components/blog/PostCard'
import { productCardSelect } from '@/components/home/data'
import { ProductRow } from '@/components/home/ProductRow'
import { Media } from '@/components/Media'
import { RichText } from '@/components/RichText'
import { getProductRatings } from '@/components/reviews/ratings'
import { generateMeta } from '@/utilities/generateMeta'
import configPromise from '@payload-config'
import { ArrowLeft } from 'lucide-react'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

export const dynamic = 'force-dynamic'

type Args = { params: Promise<{ slug: string }> }

async function queryPostBySlug(slug: string): Promise<Post | null> {
  const { isEnabled: draft } = await draftMode()
  try {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'posts',
      depth: 1,
      draft,
      limit: 1,
      overrideAccess: draft,
      pagination: false,
      where: {
        and: [
          { slug: { equals: decodeURIComponent(slug) } },
          ...(draft ? [] : [{ _status: { equals: 'published' } } as const]),
        ],
      },
    })
    return result.docs[0] ?? null
  } catch {
    return null
  }
}

async function getRelatedProducts(post: Post) {
  const ids = (post.relatedProducts ?? [])
    .map((item) => (typeof item === 'object' ? item.id : item))
    .filter(Boolean)
  if (!ids.length) return { products: [] as Partial<Product>[], ratings: {} }

  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'products',
    depth: 1,
    draft: false,
    limit: ids.length,
    overrideAccess: false,
    pagination: false,
    select: productCardSelect,
    where: { and: [{ id: { in: ids } }, { _status: { equals: 'published' } }] },
  })
  const ratings = await getProductRatings(result.docs.map((p) => p.id))
  return { products: result.docs, ratings }
}

export default async function BlogPostPage({ params }: Args) {
  const { slug } = await params
  const post = await queryPostBySlug(slug)
  if (!post) notFound()

  const cover = asMedia(post.coverImage)
  const date = formatPostDate(post.publishedOn)
  const [{ products, ratings }, latest] = await Promise.all([
    getRelatedProducts(post).catch(() => ({ products: [], ratings: {} })),
    getPosts({ limit: 4 }),
  ])
  const more = (latest?.docs ?? []).filter((item) => item.id !== post.id).slice(0, 3)

  return (
    <article>
      <header className="container max-w-4xl pb-10 pt-10 text-center md:pt-16">
        <Link
          className="inline-flex items-center gap-2 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-taupe transition-colors hover:text-cocoa"
          href="/blog"
        >
          <ArrowLeft className="size-3.5" strokeWidth={2} />
          All stories
        </Link>
        {post.topic ? <p className="eyebrow mt-8">{post.topic}</p> : null}
        <h1 className="mx-auto mt-4 max-w-3xl text-title text-balance text-cocoa">{post.title}</h1>
        {post.excerpt ? (
          <p className="mx-auto mt-5 max-w-2xl text-[1.0625rem] leading-[1.75] text-taupe">
            {post.excerpt}
          </p>
        ) : null}
        <p className="mt-6 text-[0.75rem] font-medium uppercase tracking-[0.14em] text-taupe">
          {post.author || `Team ${brand.name}`}
          {date ? (
            <>
              <span className="mx-2 text-rose">·</span>
              <time dateTime={post.publishedOn ?? undefined}>{date}</time>
            </>
          ) : null}
          <span className="mx-2 text-rose">·</span>
          {readingMinutes(post.content)} min read
        </p>
      </header>

      {cover ? (
        <div className="container max-w-6xl">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] bg-sand">
            <Media
              fill
              imgClassName="object-cover"
              priority
              resource={cover}
              size="(max-width: 1280px) 100vw, 1200px"
            />
          </div>
        </div>
      ) : null}

      <div className="container max-w-3xl py-12 md:py-16">
        <RichText
          className="prose-lg prose-headings:font-display prose-headings:font-normal prose-img:rounded-2xl"
          data={post.content}
          enableGutter={false}
        />
      </div>

      {products.length ? (
        <div className="bg-sand/70">
          <ProductRow
            align="center"
            eyebrow="Mentioned in this story"
            id="post-products"
            products={products}
            ratings={ratings}
            title="Shop the post"
          />
        </div>
      ) : null}

      {more.length ? (
        <section aria-labelledby="more-stories" className="container py-16 md:py-24">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-3">Keep reading</p>
              <h2 className="text-title text-cocoa" id="more-stories">
                More from the journal
              </h2>
            </div>
          </div>
          <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
            {more.map((item) => (
              <li key={item.id}>
                <PostCard post={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const post = await queryPostBySlug(slug)
  if (!post) return { title: 'Story not found' }

  const meta = await generateMeta({ doc: post })
  return {
    ...meta,
    description: meta.description || postExcerpt(post),
  }
}
