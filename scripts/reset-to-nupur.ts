/**
 * Clears the demo catalogue and sets the store up with the two Nupur products.
 *
 *   npx payload run scripts/reset-to-nupur.ts                  preview: lists what would change
 *   npx payload run scripts/reset-to-nupur.ts -- --confirm     do it
 *
 * (The `--` is needed: `payload run` drops flags written straight after the script name.)
 *
 * Deletes (permanently):
 * - every product except the two Nupur products, with their shades/variants
 * - all categories, then creates one "Skincare" category
 * - reviews of deleted products, and the dummy reviewer accounts (@reviews.example.com)
 * - shopping carts (they point at the deleted products)
 * - demo and placeholder images that nothing uses any more
 *
 * Keeps: your admin and customer accounts, orders, addresses, newsletter subscribers, pages.
 * Old orders stay, but their line items will no longer link to a product.
 *
 * Then: uploads the Nupur photos from scripts/nupur-images, creates the two products,
 * sets the home page hero and story photos, and sets the header menu.
 * Safe to run again: it updates the Nupur products instead of duplicating them.
 */
import config from '@payload-config'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'

// ======================================================================
// EDIT THESE: names, prices and copy for your two products.
// Prices are in paise: 59900 = ₹599. MRP is optional (shows "% off").
// ======================================================================
const PRODUCTS = [
  {
    slug: 'healthy-glow-cream',
    title: 'Healthy Glow Cream',
    size: '200 g',
    price: 59900,
    mrp: 79900,
    badge: 'bestseller' as const,
    inventory: 100,
    description:
      'A rich, creamy blend of natural, herbal and organic ingredients that leaves skin soft, nourished and glowing.',
    details: [
      'Natural, herbal and organic',
      'No parabens, no sulfates, no added chemicals',
      'For a soft, healthy glow',
    ],
    howToUse: 'Apply a small amount to clean skin and massage gently until absorbed. Use daily.',
    images: [
      { file: 'nupur-glow-cream.jpg', alt: 'Nupur Healthy Glow Cream jar' },
      { file: 'nupur-label.jpg', alt: 'Nupur Healthy Glow label' },
      { file: 'nupur-duo.jpg', alt: 'Nupur Healthy Glow Cream and Lotion' },
    ],
  },
  {
    slug: 'healthy-glow-lotion',
    title: 'Healthy Glow Lotion',
    size: '200 ml',
    price: 49900,
    mrp: 64900,
    badge: 'new' as const,
    inventory: 100,
    description:
      'A smooth, everyday lotion in an easy pump bottle, made with natural, herbal and organic ingredients for a healthy glow.',
    details: [
      'Natural, herbal and organic',
      'No parabens, no sulfates, no added chemicals',
      'Handy pump bottle for everyday use',
    ],
    howToUse: 'Pump a little onto your palm and smooth over clean skin. Use daily.',
    images: [
      { file: 'nupur-glow-lotion.jpg', alt: 'Nupur Healthy Glow Lotion pump bottle' },
      { file: 'nupur-duo.jpg', alt: 'Nupur Healthy Glow Cream and Lotion' },
      { file: 'nupur-label.jpg', alt: 'Nupur Healthy Glow label' },
    ],
  },
]

const CATEGORY = {
  title: 'Skincare',
  slug: 'skincare',
  description: 'Natural, herbal and organic skin care.',
  image: { file: 'nupur-duo.jpg', alt: 'Nupur Healthy Glow range' },
}

const HOME = {
  hero: { file: 'nupur-duo.jpg', alt: 'Nupur Healthy Glow Cream and Lotion' },
  story: { file: 'nupur-label.jpg', alt: 'Nupur natural skin care label' },
}
// ======================================================================

const CONFIRM = process.argv.includes('--confirm')
const IMAGE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'nupur-images')

const payload = await getPayload({ config })
const log = (msg: string) => payload.logger.info(`[nupur] ${msg}`)

const keepSlugs = PRODUCTS.map((p) => p.slug)

/** Images created by the demo, photo and category scripts. Never your own uploads. */
const SCRIPT_IMAGES =
  /^(unsplash-.+|category-(skincare|makeup|lips|eyes|body-hair)(-\d+)?|kesar-glow-serum-\d|daily-sunscreen-spf50|lipstick-(gulab|mitti|kumkum)|smudge-proof-kajal|sandalwood-body-oil)(-\d+)?\.(jpg|jpeg|png)$/i

// ---------- What would be deleted ----------
const productsToDelete = await payload.find({
  collection: 'products',
  depth: 0,
  draft: true,
  limit: 0,
  overrideAccess: true,
  pagination: false,
  select: { title: true, slug: true },
  trash: true,
  where: { slug: { not_in: keepSlugs } },
})
const deleteIDs = productsToDelete.docs.map((p) => p.id)

const counts = {
  products: productsToDelete.totalDocs,
  variants: (
    await payload.count({
      collection: 'variants',
      overrideAccess: true,
      trash: true,
      where: deleteIDs.length ? { product: { in: deleteIDs } } : { id: { equals: 0 } },
    })
  ).totalDocs,
  categories: (await payload.count({ collection: 'categories', overrideAccess: true })).totalDocs,
  reviews: (
    await payload.count({
      collection: 'reviews',
      overrideAccess: true,
      where: deleteIDs.length ? { product: { in: deleteIDs } } : { id: { equals: 0 } },
    })
  ).totalDocs,
  dummyReviewers: (
    await payload.count({
      collection: 'users',
      overrideAccess: true,
      where: { email: { like: '@reviews.example.com' } },
    })
  ).totalDocs,
  carts: (await payload.count({ collection: 'carts', overrideAccess: true })).totalDocs,
}

log('This will delete:')
log(`  ${counts.products} products: ${productsToDelete.docs.map((p) => p.title).join(', ') || '-'}`)
log(`  ${counts.variants} product shades/variants`)
log(`  ${counts.categories} categories`)
log(
  `  ${counts.reviews} reviews of those products, ${counts.dummyReviewers} dummy reviewer accounts`,
)
log(`  ${counts.carts} shopping carts`)
log('  demo and placeholder images that are no longer used')
log(`Then add: ${PRODUCTS.map((p) => p.title).join(' and ')}`)

if (!CONFIRM) {
  log('Preview only, nothing changed. Run again with `-- --confirm` to apply.')
  process.exit(0)
}

// ---------- Delete ----------
await payload.delete({ collection: 'carts', overrideAccess: true, where: { id: { exists: true } } })

if (deleteIDs.length) {
  await payload.delete({
    collection: 'reviews',
    overrideAccess: true,
    where: { product: { in: deleteIDs } },
  })
  await payload.delete({
    collection: 'variants',
    overrideAccess: true,
    trash: true,
    where: { product: { in: deleteIDs } },
  })
  await payload.delete({
    collection: 'products',
    overrideAccess: true,
    trash: true,
    where: { id: { in: deleteIDs } },
  })
}

// Shade types and options are only used by variants; remove the ones nothing uses now
const remainingVariants = await payload.count({
  collection: 'variants',
  overrideAccess: true,
  trash: true,
})
if (remainingVariants.totalDocs === 0) {
  await payload.delete({
    collection: 'variantOptions',
    overrideAccess: true,
    where: { id: { exists: true } },
  })
  await payload.delete({
    collection: 'variantTypes',
    overrideAccess: true,
    where: { id: { exists: true } },
  })
}

const dummyReviewers = await payload.find({
  collection: 'users',
  depth: 0,
  limit: 0,
  overrideAccess: true,
  pagination: false,
  where: { email: { like: '@reviews.example.com' } },
})
if (dummyReviewers.docs.length) {
  const ids = dummyReviewers.docs.map((u) => u.id)
  await payload.delete({
    collection: 'reviews',
    overrideAccess: true,
    where: { customer: { in: ids } },
  })
  await payload.delete({ collection: 'users', overrideAccess: true, where: { id: { in: ids } } })
}

await payload.delete({
  collection: 'categories',
  overrideAccess: true,
  where: { id: { exists: true } },
})
log('Old catalogue removed')

// ---------- Images ----------
const imageCache = new Map<string, number | string>()
async function upload(file: string, alt: string) {
  if (imageCache.has(file)) return imageCache.get(file)!
  const existing = await payload.find({
    collection: 'media',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { filename: { equals: file } },
  })
  const id =
    existing.docs[0]?.id ??
    (
      await payload.create({
        collection: 'media',
        data: { alt },
        filePath: path.join(IMAGE_DIR, file),
        overrideAccess: true,
      })
    ).id
  imageCache.set(file, id)
  return id
}

// ---------- Category ----------
const category = await payload.create({
  collection: 'categories',
  data: {
    title: CATEGORY.title,
    slug: CATEGORY.slug,
    description: CATEGORY.description,
    image: await upload(CATEGORY.image.file, CATEGORY.image.alt),
  } as never,
  overrideAccess: true,
})

// ---------- Products ----------
const text = (value: string, format = 0) => ({
  type: 'text',
  version: 1,
  detail: 0,
  format,
  mode: 'normal',
  style: '',
  text: value,
})
const block = (type: string, children: unknown[], extra: Record<string, unknown> = {}) => ({
  type,
  version: 1,
  direction: null,
  format: '',
  indent: 0,
  children,
  ...extra,
})

for (const item of PRODUCTS) {
  const gallery = []
  for (const image of item.images) gallery.push({ image: await upload(image.file, image.alt) })

  const description = {
    root: block('root', [
      block('paragraph', [text(item.description)], { textFormat: 0, textStyle: '' }),
      block(
        'list',
        item.details.map((detail, i) => block('listitem', [text(detail)], { value: i + 1 })),
        { listType: 'bullet', start: 1, tag: 'ul' },
      ),
      block('paragraph', [text('How to use: ', 1), text(item.howToUse)], {
        textFormat: 0,
        textStyle: '',
      }),
      block('paragraph', [text(`Size: ${item.size}`)], { textFormat: 0, textStyle: '' }),
    ]),
  }

  const data = {
    title: item.title,
    slug: item.slug,
    _status: 'published',
    layout: [],
    gallery,
    categories: [category.id],
    description,
    meta: {
      title: `${item.title} | Nupur`,
      description: item.description.slice(0, 155),
      image: gallery[0].image,
    },
    enableVariants: false,
    priceInINREnabled: true,
    priceInINR: item.price,
    compareAtPriceInINR: item.mrp ?? null,
    badge: item.badge ?? null,
    inventory: item.inventory,
  }

  const existing = await payload.find({
    collection: 'products',
    depth: 0,
    draft: true,
    limit: 1,
    overrideAccess: true,
    trash: true,
    where: { slug: { equals: item.slug } },
  })

  if (existing.docs[0]) {
    await payload.update({
      collection: 'products',
      id: existing.docs[0].id,
      data: { ...data, deletedAt: null } as never,
      overrideAccess: true,
    })
    log(`Updated "${item.title}"`)
  } else {
    await payload.create({ collection: 'products', data: data as never, overrideAccess: true })
    log(`Created "${item.title}"`)
  }
}

// ---------- Home page and header ----------
await payload.updateGlobal({
  slug: 'homepage',
  data: {
    heroImage: await upload(HOME.hero.file, HOME.hero.alt),
    storyImage: await upload(HOME.story.file, HOME.story.alt),
  } as never,
  overrideAccess: true,
})

const link = (label: string, url: string) => ({ link: { type: 'custom', label, url } })
await payload.updateGlobal({
  slug: 'header',
  data: {
    navItems: [
      link('Shop', '/shop'),
      ...PRODUCTS.map((p) => link(p.title.replace(/^Healthy Glow /, ''), `/products/${p.slug}`)),
      link('Our story', '/#our-story'),
      link('Contact', '/contact'),
    ],
  } as never,
  overrideAccess: true,
})
log('Home page photos and header menu set')

// ---------- Remove unused demo images ----------
const media = await payload.find({
  collection: 'media',
  depth: 0,
  limit: 0,
  overrideAccess: true,
  pagination: false,
  select: { filename: true },
})
let removed = 0
for (const doc of media.docs) {
  if (!SCRIPT_IMAGES.test(doc.filename || '')) continue
  const [inProducts, inCategories] = await Promise.all([
    payload.count({
      collection: 'products',
      overrideAccess: true,
      trash: true,
      where: {
        or: [{ 'gallery.image': { equals: doc.id } }, { 'meta.image': { equals: doc.id } }],
      },
    }),
    payload.count({
      collection: 'categories',
      overrideAccess: true,
      where: { image: { equals: doc.id } },
    }),
  ])
  if (inProducts.totalDocs || inCategories.totalDocs) continue
  await payload.delete({ collection: 'media', id: doc.id, overrideAccess: true })
  removed += 1
}
log(`Removed ${removed} unused demo images`)

log('Done. Restart `npm run dev` so the new header menu shows, then open the store.')
process.exit(0)
