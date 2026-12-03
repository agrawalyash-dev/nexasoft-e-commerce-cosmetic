/**
 * Clears the hero and story photos saved in Admin → Home page, so the website
 * uses the files in public/images/ (hero and story) instead.
 *
 *   npx payload run scripts/clear-home-photos.ts
 *
 * Only empties those two fields. The images stay in your Media library.
 */
import config from '@payload-config'
import { revalidatePath } from 'next/cache'
import { getPayload } from 'payload'

const payload = await getPayload({ config })

const before = await payload.findGlobal({ slug: 'homepage', depth: 0, overrideAccess: true })
payload.logger.info(
  `[home] Before: heroImage=${before.heroImage ?? 'empty'}, storyImage=${before.storyImage ?? 'empty'}`,
)

await payload.updateGlobal({
  slug: 'homepage',
  data: { heroImage: null, storyImage: null } as never,
  overrideAccess: true,
})

try {
  revalidatePath('/')
} catch {
  // Not inside a running site: the home page reads fresh data on every visit anyway
}

payload.logger.info('[home] Hero and story photos cleared. The site now uses public/images/.')
process.exit(0)
