import type { Metadata } from 'next'

import { brand } from '@/brand'
import { getPosts } from '@/components/blog/data'
import { PostCard } from '@/components/blog/PostCard'
import { ArrowLeft, ArrowRight, Leaf } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

// Always show the latest posts from the admin panel
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Blog',
  description: `Skin care tips, ingredient stories and gentle rituals from ${brand.name}.`,
}

type Args = { searchParams: Promise<{ page?: string }> }

export default async function BlogPage({ searchParams }: Args) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number.parseInt(pageParam || '1', 10) || 1)
  const result = await getPosts({ page })
  const posts = result?.docs ?? []

  const [featured, ...rest] = page === 1 ? posts : [undefined, ...posts]

  return (
    <>
      <section className="relative isolate overflow-hidden bg-sand">
        <div
          aria-hidden
          className="absolute -right-24 -top-24 -z-10 size-[26rem] rounded-full bg-petal blur-3xl"
        />
        <div className="container flex flex-col items-center py-14 text-center md:py-20">
          <p className="eyebrow flex items-center gap-2">
            <Leaf className="size-3.5" strokeWidth={1.75} />
            The {brand.name} journal
          </p>
          <h1 className="mt-4 text-title text-cocoa">
            Notes on <em className="italic">gentle</em> skin care
          </h1>
          <p className="mt-4 max-w-lg text-[0.9375rem] leading-[1.75] text-taupe">
            Simple routines, honest ingredient stories and toxin-free tips for a healthy glow, every
            day.
          </p>
        </div>
      </section>

      <section className="container py-14 md:py-20">
        {posts.length ? (
          <>
            {featured ? (
              <PostCard className="mb-16 md:mb-20" featured post={featured} priority />
            ) : null}
            {rest.length ? (
              <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
                {rest.map((post) =>
                  post ? (
                    <li key={post.id}>
                      <PostCard post={post} />
                    </li>
                  ) : null,
                )}
              </ul>
            ) : null}

            {result && result.totalPages > 1 ? (
              <nav
                aria-label="Blog pages"
                className="mt-16 flex items-center justify-center gap-6 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-cocoa"
              >
                {result.hasPrevPage ? (
                  <Link
                    className="inline-flex items-center gap-2 hover:text-gold"
                    href={result.prevPage === 1 ? '/blog' : `/blog?page=${result.prevPage}`}
                  >
                    <ArrowLeft className="size-3.5" /> Newer
                  </Link>
                ) : null}
                <span className="tabular text-taupe">
                  Page {result.page} of {result.totalPages}
                </span>
                {result.hasNextPage ? (
                  <Link
                    className="inline-flex items-center gap-2 hover:text-gold"
                    href={`/blog?page=${result.nextPage}`}
                  >
                    Older <ArrowRight className="size-3.5" />
                  </Link>
                ) : null}
              </nav>
            ) : null}
          </>
        ) : (
          <div className="mx-auto max-w-md rounded-[1.5rem] border border-dashed border-line p-12 text-center">
            <Leaf className="mx-auto size-8 text-gold" strokeWidth={1.25} />
            <p className="mt-4 font-display text-[1.75rem] text-cocoa">Stories coming soon</p>
            <p className="mt-2 text-[0.9375rem] text-taupe">
              Our first posts are on their way. In the meantime, explore the range.
            </p>
            <Link
              className="mt-6 inline-flex h-12 items-center rounded-full bg-cocoa px-7 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-gold-deep"
              href="/shop"
            >
              Shop now
            </Link>
          </div>
        )}
      </section>
    </>
  )
}
