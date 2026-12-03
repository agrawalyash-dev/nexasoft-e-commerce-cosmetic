import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'

import type { Post } from '../../../payload-types'

const refresh = (slug?: string | null) => {
  revalidatePath('/blog')
  if (slug) revalidatePath(`/blog/${slug}`)
  // The home page shows the latest posts
  revalidatePath('/')
}

export const revalidatePost: CollectionAfterChangeHook<Post> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (context.disableRevalidate) return doc

  try {
    if (doc._status === 'published') {
      payload.logger.info(`Revalidating blog post: /blog/${doc.slug}`)
      refresh(doc.slug)
    }
    if (
      previousDoc?._status === 'published' &&
      (doc._status !== 'published' || previousDoc.slug !== doc.slug)
    ) {
      refresh(previousDoc.slug)
    }
  } catch {
    // Not inside a Next.js request (for example a seed script)
  }

  return doc
}

export const revalidatePostDelete: CollectionAfterDeleteHook<Post> = ({
  doc,
  req: { context },
}) => {
  if (context.disableRevalidate) return doc
  try {
    refresh(doc?.slug)
  } catch {
    // Not inside a Next.js request
  }
  return doc
}
