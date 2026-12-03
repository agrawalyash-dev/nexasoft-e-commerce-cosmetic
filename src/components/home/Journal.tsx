import type { PostCardData } from '@/components/blog/data'

import { PostCard } from '@/components/blog/PostCard'
import React from 'react'

import { SectionHeader } from './SectionHeader'

/** Latest blog posts on the home page. Hidden until the first post is published. */
export function Journal({ posts }: { posts: Partial<PostCardData>[] }) {
  if (!posts.length) return null

  return (
    <section aria-labelledby="journal" className="container py-16 md:py-24">
      <SectionHeader
        description="Gentle routines, ingredient stories and toxin-free skin care tips."
        eyebrow="From the journal"
        id="journal"
        link={{ href: '/blog', label: 'Read the blog' }}
        title="Stories for your skin"
      />
      <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
        {posts.map((post) => (
          <li key={post.id}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
    </section>
  )
}
