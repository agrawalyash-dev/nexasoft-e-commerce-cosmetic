/**
 * Puts real product photography on the demo store, downloaded from Unsplash.
 *
 * Run from the project folder, after scripts/seed-demo.ts (needs an internet connection):
 *   npx payload run scripts/seed-photos.ts
 *
 * What it does:
 * - Downloads real photos from Unsplash and uploads them to your Media library (Cloudinary).
 *   Unsplash photos are free for commercial use: https://unsplash.com/license
 * - Category images: sets a photo on each demo category that has no image, or still has
 *   the old illustrated placeholder (category-*.jpg). Your own uploads are never replaced.
 * - Demo products: replaces the flat placeholder images from scripts/demo-images with photos,
 *   and adds an MRP and badge where those are empty.
 * - Adds 7 more demo products with photos (skipped if a product with that slug exists),
 *   so the shop grid looks full.
 * - Home page: sets the hero and story photos in Admin → Home page if they are empty.
 * - Header: sets the menu to Shop, Categories, Skincare, Makeup, New in, Contact if it is
 *   still empty or still the seed-demo default.
 * - Deletes the old placeholder images from Media once nothing uses them.
 *
 * Safe to run more than once.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const payload = await getPayload({ config })
const log = (msg: string) => payload.logger.info(`[seed-photos] ${msg}`)

// ---------- Photos ----------
// Each id is the Unsplash photo: https://unsplash.com/photos/<page id> is noted for checking.
type Photo = { id: string; alt: string }

const photoURL = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&crop=entropy&w=${w}&h=${h}&q=80&fm=jpg`

const CATEGORY_PHOTOS: Record<string, Photo> = {
  // GjJZ5HBl2qQ  dropper bottle on a warm background
  skincare: { id: 'photo-1713768704571-6aeb0d0e5105', alt: 'Serum bottle with a dropper' },
  // FoeIOgztCXo  assorted cosmetics close up
  makeup: { id: 'photo-1512496015851-a90fb38ba796', alt: 'Assorted makeup products' },
  // crSkE1CKQL0  lipstick swatches in brown, peach, pink and red
  lips: { id: 'photo-1631214499500-2e34edcaccfe', alt: 'Lipstick swatches in four shades' },
  // THqdExpC5eE  open eyeshadow palette in neutral shades
  eyes: { id: 'photo-1768983224486-b4dcd179b4a5', alt: 'Open eyeshadow palette' },
  // apuJlRzdcDo  oil with jasmine buds and rose petals
  'body-hair': {
    id: 'photo-1789182249805-eff75edb8f9c',
    alt: 'Body oil with jasmine and rose petals',
  },
}

const HERO_PHOTO: Photo = {
  // oTHJHz47Ht4  woman in white smiling, touching her face
  id: 'photo-1728727242233-0924178c1fb1',
  alt: 'Smiling woman touching her glowing skin',
}
const STORY_PHOTO: Photo = {
  // XYkc3MfT7b4  skincare and makeup on a clear tray
  id: 'photo-1598528738936-c50861cc75a9',
  alt: 'Skincare and makeup arranged on a tray',
}

type ProductPhotos = { photos: (Photo & { shade?: string })[]; mrp?: number; badge?: string }

/** Products created by scripts/seed-demo.ts */
const DEMO_PRODUCTS: Record<string, ProductPhotos> = {
  'kesar-glow-serum': {
    mrp: 239900,
    badge: 'bestseller',
    photos: [
      { id: 'photo-1715750968540-841103c78d47', alt: 'Kesar Glow Serum dropper bottle' }, // nC9rUC7Oyfk
      { id: 'photo-1707539160277-e39464517645', alt: 'Kesar Glow Serum with dropper' }, // io6vt4rAFo0
    ],
  },
  'daily-sunscreen-spf-50': {
    mrp: 74900,
    badge: 'new',
    photos: [
      { id: 'photo-1691707895857-23090885ab4d', alt: 'Daily Sunscreen SPF 50 tube' }, // FdjdqJIFoZI
      { id: 'photo-1673350963913-d937b5968e93', alt: 'Daily Sunscreen SPF 50 on linen' }, // imclRVSemvk
    ],
  },
  'velvet-matte-lipstick': {
    mrp: 99900,
    badge: 'trending',
    photos: [
      {
        id: 'photo-1631214524115-9942bf927d4a',
        alt: 'Velvet Matte Lipstick in Gulab',
        shade: 'gulab',
      }, // QM77NRAFVOg
      {
        id: 'photo-1773372238316-5f080152bcf1',
        alt: 'Velvet Matte Lipstick in Mitti',
        shade: 'mitti',
      }, // n6952gZMtdI
      {
        id: 'photo-1586495777744-4413f21062fa',
        alt: 'Velvet Matte Lipstick in Kumkum',
        shade: 'kumkum',
      }, // E1rH__X9SA0
    ],
  },
  'smudge-proof-kajal': {
    mrp: 49900,
    photos: [
      { id: 'photo-1596704017254-9b121068fb31', alt: 'Kajal pencil with an eye palette' }, // yxcCgzSB_iI
      { id: 'photo-1548902378-2ec44c906391', alt: 'Eye lined with kajal' }, // Wude2F3CMss
    ],
  },
  'sandalwood-body-oil': {
    photos: [
      { id: 'photo-1722933375700-e297a7996265', alt: 'Sandalwood Body Oil bottle' }, // S90LSxOB1HA
      { id: 'photo-1789182205843-68f1f81d344d', alt: 'Body oil with flowers' }, // VJ0uGW3p_EU
    ],
  },
}

/** Extra demo products so the shop looks full */
const NEW_PRODUCTS: (ProductPhotos & {
  title: string
  slug: string
  categories: string[]
  price: number
  inventory: number
  description: string
})[] = [
  {
    title: 'Rose & Niacinamide Day Cream',
    slug: 'rose-niacinamide-day-cream',
    categories: ['skincare'],
    price: 64900,
    mrp: 79900,
    badge: 'bestseller',
    inventory: 45,
    description:
      'A light gel-cream with rose water and 4% niacinamide. Hydrates without shine and sits well under sunscreen. 50 g.',
    photos: [
      { id: 'photo-1764694071508-e4b1efcd39bc', alt: 'Jar of day cream' }, // 7Cbs1ZJaPb0
      { id: 'photo-1585945037805-5fd82c2e60b1', alt: 'Day cream texture' }, // kD9qprR6HBI
    ],
  },
  {
    title: 'Gentle Gel Face Wash',
    slug: 'gentle-gel-face-wash',
    categories: ['skincare'],
    price: 34900,
    mrp: 39900,
    inventory: 70,
    description:
      'A soap-free gel cleanser that removes sunscreen and sweat without leaving skin tight. 100 ml.',
    photos: [
      { id: 'photo-1745133035248-044f76c40507', alt: 'Gentle Gel Face Wash tube' }, // JnMVElCFDCE
      { id: 'photo-1748639320154-6ba118bccc74', alt: 'Gel face wash texture' }, // j07wi0zn0Ho
    ],
  },
  {
    title: 'Glossy Lip Oil',
    slug: 'glossy-lip-oil',
    categories: ['lips', 'makeup'],
    price: 54900,
    mrp: 69900,
    badge: 'new',
    inventory: 35,
    description:
      'A non-sticky lip oil with a sheer pink tint and kokum butter. Glossy shine that keeps lips soft. 4 ml.',
    photos: [
      { id: 'photo-1635263282145-253319c75fd4', alt: 'Pink lip oil beside a lipstick' }, // 4B7CajNDgSo
      { id: 'photo-1758605456630-4883bdc0a07a', alt: 'Glossy pink lips' }, // WMdK_igQe3s
    ],
  },
  {
    title: 'Lash Lift Mascara',
    slug: 'lash-lift-mascara',
    categories: ['eyes', 'makeup'],
    price: 49900,
    mrp: 59900,
    inventory: 40,
    description:
      'Lengthens and lifts without clumping. Holds a curl through humid days and washes off with warm water. 8 ml.',
    photos: [
      { id: 'photo-1670832209136-fad04d9920f9', alt: 'Lash Lift Mascara' }, // ej6ZjlpHNKc
      { id: 'photo-1706170498499-235824fd317c', alt: 'Mascara wand close up' }, // LYjAkoRJdO4
    ],
  },
  {
    title: 'Nude Eyeshadow Palette',
    slug: 'nude-eyeshadow-palette',
    categories: ['eyes', 'makeup'],
    price: 119900,
    mrp: 149900,
    badge: 'trending',
    inventory: 25,
    description:
      'Twelve buttery mattes and shimmers in warm browns and golds that show up on every Indian skin tone.',
    photos: [
      { id: 'photo-1583931537180-7d26921260e4', alt: 'Nude eyeshadow palette' }, // 5Us84s7blq8
      { id: 'photo-1533562389935-457b1ae48a39', alt: 'Eyeshadow shades close up' }, // l3fh8RDxCvA
    ],
  },
  {
    title: 'Pro Makeup Brush Set',
    slug: 'pro-makeup-brush-set',
    categories: ['makeup'],
    price: 149900,
    mrp: 199900,
    badge: 'limited',
    inventory: 15,
    description:
      'Eight soft synthetic brushes for foundation, powder, blush and eyes, in a travel roll.',
    photos: [
      { id: 'photo-1596462502278-27bfdc403348', alt: 'Pink makeup brush set' }, // xwM61TPMlYk
      { id: 'photo-1583784561105-a674080f391e', alt: 'Makeup brushes in a row' }, // wsCwj455vh0
    ],
  },
  {
    title: 'Bhringraj Hair Oil',
    slug: 'bhringraj-hair-oil',
    categories: ['body-hair'],
    price: 44900,
    mrp: 54900,
    badge: 'bestseller',
    inventory: 50,
    description:
      'A non-greasy blend of bhringraj, amla and coconut oil for a nourishing weekly champi. 100 ml.',
    photos: [
      { id: 'photo-1792071569385-5d38c88dadcd', alt: 'Bhringraj Hair Oil dropper bottle' }, // vlrKcfM0N9U
      { id: 'photo-1782768323220-316b13e8c3f5', alt: 'Hair oil bottle' }, // Dn38jwau-Hw
    ],
  },
]

/** Placeholder files we are allowed to replace and delete */
const PLACEHOLDER_FILES =
  /^(category-(skincare|makeup|lips|eyes|body-hair)|kesar-glow-serum-[12]|daily-sunscreen-spf50|lipstick-(gulab|mitti|kumkum)|smudge-proof-kajal|sandalwood-body-oil)(-\d+)?\.(jpg|jpeg|png)$/i

// ---------- Helpers ----------
const mediaCache = new Map<string, number | string>()

/** Downloads one Unsplash photo and uploads it to Media, reusing it if it was uploaded before. */
async function uploadPhoto(photo: Photo, w: number, h: number): Promise<number | string | null> {
  const filename = `unsplash-${photo.id.replace(/^photo-/, '')}-${w}x${h}.jpg`
  if (mediaCache.has(filename)) return mediaCache.get(filename)!

  const existing = await payload.find({
    collection: 'media',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { filename: { equals: filename } },
  })
  if (existing.docs[0]) {
    mediaCache.set(filename, existing.docs[0].id)
    return existing.docs[0].id
  }

  try {
    const res = await fetch(photoURL(photo.id, w, h))
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = Buffer.from(await res.arrayBuffer())
    const doc = await payload.create({
      collection: 'media',
      data: { alt: photo.alt },
      file: { data, mimetype: 'image/jpeg', name: filename, size: data.length },
      overrideAccess: true,
    })
    mediaCache.set(filename, doc.id)
    return doc.id
  } catch (error) {
    log(
      `Could not download ${photo.id}: ${error instanceof Error ? error.message : error}. Skipped.`,
    )
    return null
  }
}

const filenameOf = (value: unknown): string =>
  value && typeof value === 'object' && 'filename' in value
    ? String((value as { filename?: string }).filename || '')
    : ''

const lexical = (text: string) => ({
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
const categoryIDs: Record<string, number | string> = {}

for (const [slug, photo] of Object.entries(CATEGORY_PHOTOS)) {
  const category = (
    await payload.find({
      collection: 'categories',
      depth: 1,
      limit: 1,
      where: { slug: { equals: slug } },
    })
  ).docs[0]
  if (!category) continue
  categoryIDs[slug] = category.id

  const current = filenameOf(category.image)
  if (category.image && !PLACEHOLDER_FILES.test(current)) {
    log(`Category "${category.title}" already has a photo, kept`)
    continue
  }

  const id = await uploadPhoto(photo, 1200, 1500)
  if (!id) continue
  await payload.update({
    collection: 'categories',
    id: category.id,
    data: { image: id } as never,
    overrideAccess: true,
  })
  log(`Category "${category.title}": photo set`)
}

// ---------- Existing demo products ----------
const shadeOptionIDs: Record<string, number | string> = {}
const shadeOptions = await payload.find({
  collection: 'variantOptions',
  depth: 0,
  limit: 50,
  overrideAccess: true,
  where: { value: { in: ['gulab', 'mitti', 'kumkum'] } },
})
for (const option of shadeOptions.docs) shadeOptionIDs[option.value] = option.id

for (const [slug, item] of Object.entries(DEMO_PRODUCTS)) {
  const product = (
    await payload.find({
      collection: 'products',
      depth: 1,
      draft: true,
      limit: 1,
      overrideAccess: true,
      where: { slug: { equals: slug } },
    })
  ).docs[0]
  if (!product) continue

  const data: Record<string, unknown> = {}

  const gallery = product.gallery || []
  const onlyPlaceholders = gallery.every((entry) => PLACEHOLDER_FILES.test(filenameOf(entry.image)))
  if (!gallery.length || onlyPlaceholders) {
    const next = []
    for (const photo of item.photos) {
      const id = await uploadPhoto(photo, 1200, 1500)
      if (!id) continue
      next.push({
        image: id,
        ...(photo.shade && shadeOptionIDs[photo.shade]
          ? { variantOption: shadeOptionIDs[photo.shade] }
          : {}),
      })
    }
    if (next.length) data.gallery = next
  }

  if (item.mrp && !product.compareAtPriceInINR) data.compareAtPriceInINR = item.mrp
  if (item.badge && !product.badge) data.badge = item.badge

  if (Object.keys(data).length) {
    await payload.update({
      collection: 'products',
      id: product.id,
      data: data as never,
      overrideAccess: true,
    })
    log(
      `"${product.title}": ${data.gallery ? 'photos' : ''}${data.gallery && (data.compareAtPriceInINR || data.badge) ? ', ' : ''}${data.compareAtPriceInINR || data.badge ? 'MRP/badge' : ''} updated`,
    )
  } else {
    log(`"${product.title}" already has photos, kept`)
  }
}

// ---------- New demo products ----------
for (const item of NEW_PRODUCTS) {
  const exists = await payload.count({
    collection: 'products',
    overrideAccess: true,
    where: { slug: { equals: item.slug } },
    trash: true,
  })
  if (exists.totalDocs > 0) {
    log(`"${item.title}" already exists, skipped`)
    continue
  }

  const gallery = []
  for (const photo of item.photos) {
    const id = await uploadPhoto(photo, 1200, 1500)
    if (id) gallery.push({ image: id })
  }
  if (!gallery.length) {
    log(`"${item.title}": no photos could be downloaded, skipped`)
    continue
  }

  await payload.create({
    collection: 'products',
    data: {
      title: item.title,
      slug: item.slug,
      _status: 'published',
      layout: [],
      gallery,
      categories: item.categories.map((slug) => categoryIDs[slug]).filter(Boolean),
      description: lexical(item.description),
      meta: { title: item.title, description: item.description.slice(0, 150) },
      priceInINREnabled: true,
      priceInINR: item.price,
      compareAtPriceInINR: item.mrp,
      badge: item.badge,
      inventory: item.inventory,
    } as never,
    overrideAccess: true,
  })
  log(`Created "${item.title}"`)
}

// ---------- Home page photos ----------
const homepage = await payload.findGlobal({ slug: 'homepage', depth: 0, overrideAccess: true })
const homeData: Record<string, unknown> = {}
if (!homepage.heroImage) homeData.heroImage = await uploadPhoto(HERO_PHOTO, 2400, 1350)
if (!homepage.storyImage) homeData.storyImage = await uploadPhoto(STORY_PHOTO, 1400, 1600)
for (const key of Object.keys(homeData)) if (!homeData[key]) delete homeData[key]
if (Object.keys(homeData).length) {
  await payload.updateGlobal({ slug: 'homepage', data: homeData as never, overrideAccess: true })
  log('Home page hero/story photos set')
}

// ---------- Header menu ----------
const header = await payload.findGlobal({ slug: 'header', depth: 0, overrideAccess: true })
const labels = (header.navItems || []).map((item) => item.link?.label).join('|')
if (!labels || labels === 'Shop all|Skincare|Makeup') {
  const link = (label: string, url: string) => ({ link: { type: 'custom', label, url } })
  await payload.updateGlobal({
    slug: 'header',
    data: {
      navItems: [
        link('Shop', '/shop'),
        link('Categories', '/categories'),
        link('Skincare', '/shop?category=skincare'),
        link('Makeup', '/shop?category=makeup'),
        link('New in', '/shop?sort=-createdAt'),
        link('Contact', '/contact'),
      ],
    } as never,
    overrideAccess: true,
  })
  log('Header menu set: Shop, Categories, Skincare, Makeup, New in, Contact')
}

// ---------- Remove unused placeholder images ----------
const allMedia = await payload.find({
  collection: 'media',
  depth: 0,
  limit: 0,
  overrideAccess: true,
  pagination: false,
  select: { filename: true },
})
const home = await payload.findGlobal({ slug: 'homepage', depth: 0, overrideAccess: true })
const usedOnHome = new Set([home.heroImage, home.storyImage].filter(Boolean).map(String))
let removed = 0
for (const media of allMedia.docs) {
  if (!PLACEHOLDER_FILES.test(media.filename || '')) continue
  if (usedOnHome.has(String(media.id))) continue
  const [inProducts, inCategories] = await Promise.all([
    payload.count({
      collection: 'products',
      overrideAccess: true,
      where: {
        or: [{ 'gallery.image': { equals: media.id } }, { 'meta.image': { equals: media.id } }],
      },
    }),
    payload.count({
      collection: 'categories',
      overrideAccess: true,
      where: { image: { equals: media.id } },
    }),
  ])
  if (inProducts.totalDocs || inCategories.totalDocs) continue
  await payload.delete({ collection: 'media', id: media.id, overrideAccess: true })
  removed += 1
}
if (removed) log(`Removed ${removed} old placeholder images from Media`)

log('Done. Open the store to see the photos.')
process.exit(0)
