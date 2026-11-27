/**
 * Adds dummy ratings and reviews to your published products, so you can see the
 * review section, star ratings and admin moderation queue with realistic data.
 *
 * Run from the project folder:
 *   npx payload run scripts/seed-reviews.ts            add dummy reviews
 *   npx payload run scripts/seed-reviews.ts -- --remove   delete every dummy review and reviewer
 *
 * (The `--` is needed: `payload run` drops any flags written straight after the script name.)
 *
 * What it does:
 * - Creates 10 dummy reviewer accounts (emails end in @reviews.example.com, which can
 *   never receive mail) with random passwords nobody knows.
 * - Gives each published product 3 to 6 reviews, mostly 4 and 5 stars, spread over the
 *   last 90 days. Most are approved; about one in eight stays "pending" so you can try
 *   approving from the admin panel.
 * - Marks about half as "Verified purchase" so you can see the badge. That flag is fake
 *   for these dummy reviews: run with --remove before going live.
 *
 * Safe to run more than once: a reviewer never reviews the same product twice.
 * Run scripts/seed-demo.ts first if you have no products yet.
 */
import config from '@payload-config'
import { randomBytes } from 'crypto'
import { getPayload } from 'payload'

const payload = await getPayload({ config })
const log = (msg: string) => payload.logger.info(`[seed-reviews] ${msg}`)

const EMAIL_DOMAIN = 'reviews.example.com'
const REMOVE = process.argv.includes('--remove') || process.env.REMOVE_DUMMY_REVIEWS === '1'

// ---------- Remove mode ----------
if (REMOVE) {
  const reviewers = await payload.find({
    collection: 'users',
    depth: 0,
    limit: 0,
    pagination: false,
    where: { email: { like: `@${EMAIL_DOMAIN}` } },
  })
  const ids = reviewers.docs.map((user) => user.id)

  if (ids.length) {
    const deleted = await payload.delete({
      collection: 'reviews',
      overrideAccess: true,
      where: { customer: { in: ids } },
    })
    await payload.delete({ collection: 'users', overrideAccess: true, where: { id: { in: ids } } })
    log(`Removed ${deleted.docs.length} dummy reviews and ${ids.length} dummy reviewers.`)
  } else {
    log('No dummy reviewers found. Nothing to remove.')
  }
  process.exit(0)
}

// ---------- Safety checks ----------
// The first user ever created becomes an admin, so never let a dummy reviewer be first.
const userCount = await payload.count({ collection: 'users', overrideAccess: true })
if (userCount.totalDocs === 0) {
  log('No users yet. Create your admin account at /admin first, then run this again.')
  process.exit(1)
}

const products = await payload.find({
  collection: 'products',
  depth: 0,
  limit: 0,
  overrideAccess: true,
  pagination: false,
  select: { title: true },
  where: { _status: { equals: 'published' } },
})

if (!products.docs.length) {
  log('No published products. Run `npx payload run scripts/seed-demo.ts` first.')
  process.exit(1)
}

// ---------- Dummy reviewers ----------
const reviewerNames = [
  'Ananya Iyer',
  'Priya Sharma',
  'Meera Nair',
  'Kavya Reddy',
  'Riya Kapoor',
  'Sneha Patil',
  'Aditi Joshi',
  'Fatima Shaikh',
  'Neha Gupta',
  'Ishita Banerjee',
]

const reviewers = []
for (const [i, name] of reviewerNames.entries()) {
  const email = `reviewer${i + 1}@${EMAIL_DOMAIN}`
  const existing = await payload.find({
    collection: 'users',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { email: { equals: email } },
  })

  if (existing.docs[0]) {
    reviewers.push(existing.docs[0])
    continue
  }

  const user = await payload.create({
    collection: 'users',
    data: {
      name,
      email,
      password: randomBytes(24).toString('base64url'),
      roles: ['customer'],
    } as never,
    overrideAccess: true,
  })
  reviewers.push(user)
}
log(`${reviewers.length} dummy reviewers ready`)

// ---------- Review text ----------
type Template = { rating: number; title: string; content: string }

const templates: Template[] = [
  {
    rating: 5,
    title: 'Holy grail for me',
    content:
      "I've finished one and already reordered. Lightweight, absorbs quickly and doesn't leave my skin greasy even in Mumbai humidity.",
  },
  {
    rating: 5,
    title: 'Worth every rupee',
    content:
      'Beautiful texture and a very subtle fragrance. A little goes a long way, so it lasts much longer than I expected.',
  },
  {
    rating: 5,
    title: 'My whole family uses it now',
    content:
      'Bought it for myself, my sister stole it, and now my mum wants one too. Gentle enough for sensitive skin.',
  },
  {
    rating: 5,
    title: 'Lovely packaging, even better product',
    content:
      'Arrived well packed and the product itself is excellent. Noticed a visible difference in about two weeks.',
  },
  {
    rating: 4,
    title: 'Really good, small nitpick',
    content:
      'Works well and feels premium. Only wish the bottle were a bit bigger for the price. Would still buy again.',
  },
  {
    rating: 4,
    title: 'Great for daily use',
    content:
      'Easy to fit into my morning routine. No breakouts so far and it sits nicely under makeup.',
  },
  {
    rating: 4,
    title: 'Good but takes time',
    content:
      'Did not see much change in the first week, but after a month my skin definitely looks brighter.',
  },
  {
    rating: 4,
    title: 'Nice shade',
    content:
      'The colour is closer to the photos than I expected. Stays on through lunch with a light touch-up.',
  },
  {
    rating: 3,
    title: 'Decent, not amazing',
    content:
      'It does the job, but I did not notice anything special compared with what I was using before.',
  },
  {
    rating: 3,
    title: 'Okay for the price',
    content:
      'Texture is nice but the scent is a bit strong for me. Fades after a few minutes though.',
  },
  {
    rating: 2,
    title: 'Not for oily skin',
    content:
      'Felt too heavy on my oily T-zone in summer. Might be better for dry skin or winter months.',
  },
  {
    rating: 5,
    title: '',
    content: 'Simply love it. Will keep buying.',
  },
  {
    rating: 4,
    title: 'Quick delivery',
    content: '',
  },
]

/** Small seeded random (mulberry32) so the same product always gets the same reviews. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/** Mostly happy customers, like a real store: 5★ 50%, 4★ 30%, 3★ 12%, 2★ 8% */
const pickRating = (r: number) => (r < 0.5 ? 5 : r < 0.8 ? 4 : r < 0.92 ? 3 : 2)

const DAY = 24 * 60 * 60 * 1000
let created = 0
let skipped = 0
let pending = 0

for (const product of products.docs) {
  const rand = seeded(Number(product.id) * 7919 + 13)
  const count = 3 + Math.floor(rand() * 4) // 3 to 6 reviews
  const pool = [...reviewers].sort(() => rand() - 0.5).slice(0, count)

  const usedTemplates = new Set<Template>()

  for (const reviewer of pool) {
    const already = await payload.count({
      collection: 'reviews',
      overrideAccess: true,
      where: {
        and: [{ customer: { equals: reviewer.id } }, { product: { equals: product.id } }],
      },
    })
    if (already.totalDocs > 0) {
      skipped += 1
      continue
    }

    // Pick a rating, then a review text with that rating not yet used on this product
    const rating = pickRating(rand())
    const options = templates.filter((t) => t.rating === rating && !usedTemplates.has(t))
    const fallback = templates.filter((t) => !usedTemplates.has(t))
    const choices = options.length ? options : fallback.length ? fallback : templates
    const template = choices[Math.floor(rand() * choices.length)]
    usedTemplates.add(template)

    // Goes through your Reviews hooks exactly like a real customer submission:
    // rating validated, customer set from the user, status forced to "pending".
    const review = await payload.create({
      collection: 'reviews',
      data: {
        product: product.id,
        rating: template.rating,
        title: template.title,
        content: template.content,
      } as never,
      overrideAccess: true,
      user: reviewer,
    })

    // Moderate it and backdate it. Written straight to the database so the
    // review hooks (which reset status on customer edits) don't run again.
    const isPending = rand() < 0.125
    const createdAt = new Date(
      Date.now() - Math.floor(rand() * 90) * DAY - Math.floor(rand() * DAY),
    )
    await payload.db.updateOne({
      collection: 'reviews',
      id: review.id,
      data: {
        status: isPending ? 'pending' : 'approved',
        verifiedPurchase: rand() < 0.5,
        createdAt: createdAt.toISOString(),
        updatedAt: createdAt.toISOString(),
      },
      returning: false,
    })

    created += 1
    if (isPending) pending += 1
  }

  log(`"${product.title}": ${pool.length} reviewers`)
}

log(
  `Done. Added ${created} reviews (${created - pending} approved, ${pending} pending)` +
    (skipped ? `, skipped ${skipped} that already existed.` : '.'),
)
log('Open any product page to see them, or Ecommerce → Reviews in the admin panel.')
process.exit(0)
