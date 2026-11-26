/**
 * Adds 5 demo cosmetic products so you can see the storefront with real-looking data.
 *
 * Run from the project folder:
 *   npx payload run scripts/seed-demo.ts
 *
 * Safe to run more than once: anything that already exists (matched by slug or name)
 * is skipped, never duplicated or overwritten. Prices are in paise (₹1 = 100).
 */
import config from '@payload-config'
import path from 'path'
import { getPayload } from 'payload'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const IMAGES = path.join(dirname, 'demo-images')

const payload = await getPayload({ config })
const log = (msg: string) => payload.logger.info(`[seed-demo] ${msg}`)

/** Lexical rich text with a single paragraph */
const paragraph = (text: string) => ({
  root: {
    type: 'root',
    version: 1,
    direction: null,
    format: '' as const,
    indent: 0,
    children: [
      {
        type: 'paragraph',
        version: 1,
        direction: null,
        format: '' as const,
        indent: 0,
        textFormat: 0,
        textStyle: '',
        children: [
          { type: 'text', version: 1, detail: 0, format: 0, mode: 'normal', style: '', text },
        ],
      },
    ],
  },
})

// ---------- Categories ----------
const categoryData = [
  { title: 'Skincare', slug: 'skincare' },
  { title: 'Makeup', slug: 'makeup' },
  { title: 'Lips', slug: 'lips' },
  { title: 'Eyes', slug: 'eyes' },
  { title: 'Body & Hair', slug: 'body-hair' },
]

const categories: Record<string, number | string> = {}

for (const item of categoryData) {
  // Reuse categories you already created, matched by slug or by title
  const existing = await payload.find({
    collection: 'categories',
    where: { or: [{ slug: { equals: item.slug } }, { title: { equals: item.title } }] },
    limit: 1,
    depth: 0,
  })
  if (existing.docs[0]) {
    categories[item.slug] = existing.docs[0].id
    log(`Category "${item.title}" already exists`)
  } else {
    const doc = await payload.create({ collection: 'categories', data: item })
    categories[item.slug] = doc.id
    log(`Created category "${item.title}"`)
  }
}

// ---------- Shade variant type and options ----------
let shadeType = (
  await payload.find({ collection: 'variantTypes', where: { name: { equals: 'shade' } }, limit: 1 })
).docs[0]

if (!shadeType) {
  shadeType = await payload.create({
    collection: 'variantTypes',
    data: { label: 'Shade', name: 'shade' },
  })
  log('Created variant type "Shade"')
}

const shadeOptions: Record<string, number | string> = {}

for (const [label, value] of [
  ['Gulab', 'gulab'],
  ['Mitti', 'mitti'],
  ['Kumkum', 'kumkum'],
]) {
  const existing = (
    await payload.find({
      collection: 'variantOptions',
      where: { and: [{ value: { equals: value } }, { variantType: { equals: shadeType.id } }] },
      limit: 1,
      depth: 0,
    })
  ).docs[0]

  shadeOptions[value] = existing
    ? existing.id
    : (
        await payload.create({
          collection: 'variantOptions',
          data: { label, value, variantType: shadeType.id },
        })
      ).id
}
log('Shade options ready: Gulab, Mitti, Kumkum')

// ---------- Images ----------
const upload = async (file: string, alt: string) => {
  const existing = (
    await payload.find({ collection: 'media', where: { alt: { equals: alt } }, limit: 1, depth: 0 })
  ).docs[0]
  if (existing) return existing.id
  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    filePath: path.join(IMAGES, file),
  })
  return doc.id
}

// ---------- Products ----------
type Demo = {
  title: string
  slug: string
  categories: string[]
  price: number
  inventory: number
  description: string
  meta: string
  images: { file: string; alt: string; shade?: string }[]
  shades?: { value: string; inventory: number }[]
}

const products: Demo[] = [
  {
    title: 'Kesar Glow Serum',
    slug: 'kesar-glow-serum',
    categories: ['skincare'],
    price: 189900,
    inventory: 40,
    description:
      'A lightweight saffron and niacinamide serum that evens tone and gives skin a soft glow. Use three drops, morning and night. 30 ml.',
    meta: 'Saffron and niacinamide face serum for even, glowing skin.',
    images: [
      { file: 'kesar-glow-serum-1.jpg', alt: 'Kesar Glow Serum bottle' },
      { file: 'kesar-glow-serum-2.jpg', alt: 'Kesar Glow Serum, second view' },
    ],
  },
  {
    title: 'Daily Sunscreen SPF 50',
    slug: 'daily-sunscreen-spf-50',
    categories: ['skincare'],
    price: 59900,
    inventory: 60,
    description:
      'A weightless sunscreen with no white cast, made for Indian skin tones. SPF 50, PA++++. 50 g.',
    meta: 'Lightweight SPF 50 sunscreen with no white cast.',
    images: [{ file: 'daily-sunscreen-spf50.jpg', alt: 'Daily Sunscreen SPF 50 tube' }],
  },
  {
    title: 'Velvet Matte Lipstick',
    slug: 'velvet-matte-lipstick',
    categories: ['lips', 'makeup'],
    price: 79900,
    inventory: 0,
    description:
      'Soft-matte colour that stays comfortable for hours. Enriched with kokum butter. 4.2 g.',
    meta: 'Comfortable matte lipstick in warm Indian shades.',
    images: [
      { file: 'lipstick-gulab.jpg', alt: 'Velvet Matte Lipstick in Gulab', shade: 'gulab' },
      { file: 'lipstick-mitti.jpg', alt: 'Velvet Matte Lipstick in Mitti', shade: 'mitti' },
      { file: 'lipstick-kumkum.jpg', alt: 'Velvet Matte Lipstick in Kumkum', shade: 'kumkum' },
    ],
    shades: [
      { value: 'gulab', inventory: 25 },
      { value: 'mitti', inventory: 25 },
      { value: 'kumkum', inventory: 0 }, // shows as out of stock
    ],
  },
  {
    title: 'Smudge-proof Kajal',
    slug: 'smudge-proof-kajal',
    categories: ['eyes', 'makeup'],
    price: 39900,
    inventory: 8, // shows "Only 8 left"
    description: 'Deep black kajal with a creamy glide. Stays put through heat and humidity.',
    meta: 'Smudge-proof black kajal for everyday wear.',
    images: [{ file: 'smudge-proof-kajal.jpg', alt: 'Smudge-proof Kajal pencil' }],
  },
  {
    title: 'Sandalwood Body Oil',
    slug: 'sandalwood-body-oil',
    categories: ['body-hair'],
    price: 99900,
    inventory: 30,
    description:
      'A dry-touch body oil that sinks in fast and leaves a warm sandalwood scent. 100 ml.',
    meta: 'Fast-absorbing body oil with sandalwood.',
    images: [{ file: 'sandalwood-body-oil.jpg', alt: 'Sandalwood Body Oil bottle' }],
  },
]

for (const item of products) {
  const existing = (
    await payload.find({
      collection: 'products',
      where: { slug: { equals: item.slug } },
      limit: 1,
      depth: 0,
      draft: true,
      trash: true, // also look in the trash, the slug must be unique there too
    })
  ).docs[0]

  if (existing) {
    log(
      existing.deletedAt
        ? `Product "${item.title}" is in the trash. Restore it, or delete it permanently from the trash and run this again.`
        : `Product "${item.title}" already exists, skipped`,
    )
    continue
  }

  const gallery = []
  for (const image of item.images) {
    gallery.push({
      image: await upload(image.file, image.alt),
      ...(image.shade ? { variantOption: shadeOptions[image.shade] } : {}),
    })
  }

  const hasShades = Boolean(item.shades?.length)

  let product
  try {
    product = await payload.create({
      collection: 'products',
      data: {
        title: item.title,
        slug: item.slug,
        _status: 'published',
        layout: [],
        gallery,
        categories: item.categories.map((slug) => categories[slug]),
        description: paragraph(item.description),
        meta: { title: item.title, description: item.meta },
        ...(hasShades
          ? { enableVariants: true, variantTypes: [shadeType.id] }
          : { priceInINREnabled: true, priceInINR: item.price, inventory: item.inventory }),
      } as never,
    })
  } catch (error) {
    log(
      `Could not create "${item.title}": ${error instanceof Error ? error.message : String(error)}. ` +
        `Another product (maybe in the trash) may already use the slug "${item.slug}". Skipped.`,
    )
    continue
  }

  for (const shade of item.shades || []) {
    await payload.create({
      collection: 'variants',
      data: {
        product: product.id,
        options: [shadeOptions[shade.value]],
        priceInINREnabled: true,
        priceInINR: item.price,
        inventory: shade.inventory,
        _status: 'published',
      } as never,
    })
  }

  log(`Created product "${item.title}"${hasShades ? ' with 3 shades' : ''}`)
}

// ---------- Header links ----------
await payload.updateGlobal({
  slug: 'header',
  data: {
    navItems: [
      { link: { type: 'custom', label: 'Shop all', url: '/shop' } },
      { link: { type: 'custom', label: 'Skincare', url: '/shop?category=skincare' } },
      { link: { type: 'custom', label: 'Makeup', url: '/shop?category=makeup' } },
    ],
  } as never,
})
log('Header links set: Shop all, Skincare, Makeup')

log('Done. Open http://localhost:3000 to see the products.')
process.exit(0)
