/**
 * Adds 3 sample blog posts so the Blog page and the home page "From the journal"
 * section have something to show. Edit or delete them in Admin → Blog posts later.
 *
 *   npx payload run scripts/seed-blog.ts                 add the sample posts
 *   npx payload run scripts/seed-blog.ts -- --remove     delete the sample posts again
 *
 * (The `--` is needed: `payload run` drops flags written straight after the script name.)
 *
 * Safe to run more than once: a post that already exists (same slug) is skipped.
 * Posts have no cover image; add one in the admin whenever you like.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

// ---------- Rich text helpers ----------
const text = (value: string, format = 0) => ({
  type: 'text',
  version: 1,
  detail: 0,
  format,
  mode: 'normal',
  style: '',
  text: value,
})
const node = (type: string, children: unknown[], extra: Record<string, unknown> = {}) => ({
  type,
  version: 1,
  direction: 'ltr',
  format: '',
  indent: 0,
  children,
  ...extra,
})
const p = (value: string) => node('paragraph', [text(value)], { textFormat: 0, textStyle: '' })
const h2 = (value: string) => node('heading', [text(value)], { tag: 'h2' })
const list = (items: string[]) =>
  node(
    'list',
    items.map((item, i) => node('listitem', [text(item)], { value: i + 1 })),
    { listType: 'bullet', start: 1, tag: 'ul' },
  )
const quote = (value: string) => node('quote', [text(value)])
const doc = (...children: unknown[]) => ({ root: node('root', children) })

// ---------- Sample posts ----------
const POSTS = [
  {
    slug: 'why-toxin-free-skin-care-matters',
    title: 'Why toxin-free skin care matters',
    topic: 'Skin care tips',
    excerpt:
      'What parabens and sulfates are, why we leave them out, and what gentle, toxin-free care means for everyday skin.',
    content: doc(
      p(
        'Your skin is with you every single day, through sun, dust, pollution and long working hours. The products you put on it should be gentle, honest and simple.',
      ),
      h2('What we leave out'),
      list([
        'No parabens: preservatives many people prefer to avoid.',
        'No sulfates: harsh cleansing agents that can strip natural oils.',
        'No added chemicals: nothing added just for show.',
      ]),
      h2('What that means for your skin'),
      p(
        'Fewer harsh ingredients means less for your skin to deal with. Toxin-free care lets you build a routine you can follow every day, without worrying about what is inside the jar.',
      ),
      quote('Simple care, done every day, is what brings out a healthy glow.'),
    ),
  },
  {
    slug: 'simple-daily-routine-for-a-healthy-glow',
    title: 'A simple daily routine for a healthy glow',
    topic: 'Routines',
    excerpt:
      'Three easy steps, morning and night, for soft and glowing skin. No ten-step routine needed.',
    content: doc(
      p(
        'Glowing skin does not need a long list of products. A short routine you actually follow works better than a complicated one you skip.',
      ),
      h2('Morning'),
      list([
        'Wash your face with lukewarm water.',
        'Apply a small amount of Healthy Glow Cream and massage gently until absorbed.',
        'Step out with sun protection.',
      ]),
      h2('Night'),
      list([
        'Clean away the day: dust, sweat and makeup.',
        'Smooth Healthy Glow Body Butter over face and body.',
        'Sleep well. Your skin repairs itself overnight.',
      ]),
      p('Give it a few weeks. Consistency is the real secret.'),
    ),
  },
  {
    slug: 'caring-for-your-skin-in-indian-weather',
    title: 'Caring for your skin in Indian weather',
    topic: 'Seasonal care',
    excerpt:
      'Humid summers, dry winters and monsoon in between. How to adjust your routine through the year.',
    content: doc(
      p(
        'Indian weather changes a lot through the year, and your skin feels every change. A few small adjustments keep it comfortable in every season.',
      ),
      h2('Summer'),
      p(
        'Use a light layer of moisturiser, drink plenty of water and wash your face after being outdoors.',
      ),
      h2('Monsoon'),
      p(
        'Humidity can make skin feel sticky. Keep your routine light and cleanse gently twice a day.',
      ),
      h2('Winter'),
      p(
        'Dry air pulls moisture from the skin. Apply a richer layer of cream at night and do not skip your body Body Butter.',
      ),
    ),
  },
]

// ---------- Run ----------
const payload = await getPayload({ config })
const log = (msg: string) => payload.logger.info(`[seed-blog] ${msg}`)
const slugs = POSTS.map((post) => post.slug)

if (process.argv.includes('--remove')) {
  const result = await payload.delete({
    collection: 'posts',
    overrideAccess: true,
    where: { slug: { in: slugs } },
  })
  log(`Removed ${result.docs.length} sample posts`)
  process.exit(0)
}

let added = 0
for (const [i, post] of POSTS.entries()) {
  const existing = await payload.count({
    collection: 'posts',
    overrideAccess: true,
    where: { slug: { equals: post.slug } },
  })
  if (existing.totalDocs) {
    log(`Skipped "${post.title}" (already exists)`)
    continue
  }

  // Newest first in the order above: one day apart
  const publishedOn = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString()

  await payload.create({
    collection: 'posts',
    data: {
      ...post,
      author: 'Team Nupur',
      publishedOn,
      _status: 'published',
    } as never,
    overrideAccess: true,
    context: { disableRevalidate: true },
  })
  log(`Added "${post.title}"`)
  added += 1
}

log(`Done. ${added} sample posts added. Open /blog to see them.`)
process.exit(0)
