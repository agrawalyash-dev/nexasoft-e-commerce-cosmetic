import type { GlobalAfterChangeHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

/**
 * Clears the cached copy of a global (header, footer…) as soon as it is saved in the admin panel.
 *
 * The header and footer are rendered inside the root layout, so every page that was
 * pre-rendered at build time holds its own copy of them. Without this hook the admin
 * change only appears after the next build, and pages built at different times show
 * different menus. `revalidatePath('/', 'layout')` purges every page under the layout.
 */
export const revalidateGlobal =
  (slug: string): GlobalAfterChangeHook =>
  ({ doc, req }) => {
    if (req.context?.disableRevalidate) return doc

    try {
      revalidateTag(`global_${slug}`, { expire: 0 })
      revalidatePath('/', 'layout')
      req.payload.logger.info(`Revalidated global: ${slug}`)
    } catch {
      // Not inside a Next.js request (for example a seed script run from the CLI)
    }

    return doc
  }
