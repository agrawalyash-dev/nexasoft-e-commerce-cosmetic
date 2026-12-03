import type { Config } from 'src/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

type Global = keyof Config['globals']

/**
 * Reads a global (header, footer…) straight from the database.
 *
 * This used to be wrapped in Next.js `unstable_cache` with no expiry. On hosts like Vercel
 * that cache is kept across deployments, so an old menu could stay on the site forever,
 * even after rebuilding, while the admin showed the new one. Now the data is read fresh;
 * React `cache` only avoids reading it twice while one page is being rendered.
 * Pages built ahead of time are refreshed by the `revalidateGlobal` hook when you save.
 */
const getGlobal = cache(async <T extends Global>(slug: T, depth = 0) => {
  const payload = await getPayload({ config: configPromise })

  return payload.findGlobal({
    slug,
    depth,
  })
})

/** Kept with the same shape as before so the Header and Footer need no changes. */
export const getCachedGlobal =
  <T extends Global>(slug: T, depth = 0) =>
  () =>
    getGlobal(slug, depth) as ReturnType<typeof getGlobal<T>>
