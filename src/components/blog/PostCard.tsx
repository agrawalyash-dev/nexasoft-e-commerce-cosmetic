import { Media } from '@/components/Media'
import { cn } from '@/utilities/cn'
import { ArrowUpRight, Leaf } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { asMedia, formatPostDate, postExcerpt, readingMinutes, type PostCardData } from './data'

type Props = {
  post: Partial<PostCardData>
  /** Large, side-by-side layout for the newest post */
  featured?: boolean
  priority?: boolean
  className?: string
}

/** Placeholder shown when a post has no cover image */
function CoverPlaceholder() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-cocoa">
      <div className="absolute inset-6 rounded-t-full border border-rose-light/40" />
      <Leaf className="size-10 text-rose-light" strokeWidth={1.25} />
    </div>
  )
}

export function PostCard({ post, featured, priority, className }: Props) {
  const cover = asMedia(post.coverImage)
  const href = `/blog/${post.slug}`
  const date = formatPostDate(post.publishedOn)
  const minutes = readingMinutes(post.content)

  return (
    <article
      className={cn(
        'group relative',
        featured && 'grid items-center gap-8 md:grid-cols-[1.25fr_1fr] md:gap-12',
        className,
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden rounded-[1.5rem] bg-sand',
          featured ? 'aspect-[16/10]' : 'aspect-[4/3]',
        )}
      >
        {cover ? (
          <Media
            fill
            imgClassName="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            priority={priority}
            resource={cover}
            size={featured ? '(max-width: 768px) 100vw, 60vw' : '(max-width: 768px) 100vw, 33vw'}
          />
        ) : (
          <CoverPlaceholder />
        )}
        {post.topic ? (
          <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-cocoa backdrop-blur">
            {post.topic}
          </span>
        ) : null}
      </div>

      <div className={cn(featured ? '' : 'mt-5')}>
        <p className="text-[0.75rem] font-medium uppercase tracking-[0.14em] text-taupe">
          {date ? <time dateTime={post.publishedOn ?? undefined}>{date}</time> : null}
          {date ? <span className="mx-2 text-rose">·</span> : null}
          {minutes} min read
        </p>
        <h3
          className={cn(
            'mt-3 font-display text-cocoa',
            featured ? 'text-title' : 'text-[1.75rem] leading-[1.1]',
          )}
        >
          <Link className="after:absolute after:inset-0" href={href}>
            {post.title}
          </Link>
        </h3>
        <p
          className={cn(
            'mt-3 text-[0.9375rem] leading-[1.75] text-taupe',
            featured ? 'max-w-md' : 'line-clamp-3',
          )}
        >
          {postExcerpt(post)}
        </p>
        <span className="mt-5 inline-flex items-center gap-2 border-b border-cocoa/25 pb-1 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-cocoa transition-colors group-hover:border-cocoa">
          Read the story
          <ArrowUpRight className="size-3.5" strokeWidth={2} />
        </span>
      </div>
    </article>
  )
}
