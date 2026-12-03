import type { Media, Post } from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const POSTS_PER_PAGE = 9

export const postCardSelect = {
  title: true,
  slug: true,
  excerpt: true,
  coverImage: true,
  publishedOn: true,
  topic: true,
  author: true,
  content: true,
} as const

export type PostCardData = Pick<
  Post,
  | 'id'
  | 'title'
  | 'slug'
  | 'excerpt'
  | 'coverImage'
  | 'publishedOn'
  | 'topic'
  | 'author'
  | 'content'
>

export const asMedia = (value: unknown): Media | undefined =>
  value && typeof value === 'object' ? (value as Media) : undefined

export const formatPostDate = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : ''

/** Plain text of a Lexical rich text value */
function collectText(node: unknown): string {
  if (!node || typeof node !== 'object') return ''
  const n = node as { text?: string; children?: unknown[]; root?: unknown }
  if (n.root) return collectText(n.root)
  return `${n.text ?? ''} ${(n.children ?? []).map(collectText).join(' ')}`
}

export function readingMinutes(content: unknown): number {
  const words = collectText(content).trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

export function postExcerpt(
  post: Partial<Pick<Post, 'excerpt' | 'content'>>,
  length = 160,
): string {
  if (post.excerpt?.trim()) return post.excerpt.trim()
  const text = collectText(post.content).replace(/\s+/g, ' ').trim()
  return text.length > length ? `${text.slice(0, length).replace(/\s+\S*$/, '')}…` : text
}

const published = { _status: { equals: 'published' } } as const

/** Published posts, newest first. Never throws, so the site still renders before the first post. */
export async function getPosts({ page = 1, limit = POSTS_PER_PAGE } = {}) {
  try {
    const payload = await getPayload({ config: configPromise })
    return await payload.find({
      collection: 'posts',
      depth: 1,
      draft: false,
      limit,
      overrideAccess: false,
      page,
      select: postCardSelect,
      sort: '-publishedOn',
      where: published,
    })
  } catch {
    return null
  }
}
