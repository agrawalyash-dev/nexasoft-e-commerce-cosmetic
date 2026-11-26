/**
 * Everything that names or describes the store lives here.
 * Change the values in this file and the whole storefront updates.
 *
 * "Saanjh" is a placeholder name. Replace it with your brand.
 */
export type PromiseIcon = 'truck' | 'cash' | 'returns' | 'cruelty-free' | 'secure' | 'leaf'

export type BrandConfig = {
  name: string
  tagline: string
  announcement?: string
  email: string
  phone?: string
  supportHours?: string
  about: string
  social: { instagram?: string; youtube?: string; facebook?: string }
  promises: { icon: PromiseIcon; title: string; text: string }[]
  home: {
    heroTitle: string
    heroText: string
    routineTitle: string
    routine: { title: string; text: string; link: { label: string; href: string } }[]
    ingredientsTitle: string
    ingredientsText: string
    ingredients: { name: string; note: string }[]
    helpTitle: string
    helpText: string
  }
}

export const brand: BrandConfig = {
  name: 'Saanjh',
  /** Short line used in page titles and the footer */
  tagline: 'Skincare and colour for Indian skin and Indian weather',
  /** Small bar above the header. Set to '' to hide it. */
  // announcement: 'Free shipping on orders above ₹999',
  /** Shown in the footer and on the contact links */
  email: 'care@saanjh.in',
  phone: '+91 00000 00000',
  /** When customers can reach you. Set to '' to hide. */
  supportHours: 'Monday to Saturday, 10am to 6pm',
  /** Two or three lines about the brand, shown in the footer */
  about:
    'Light textures, ingredients we can explain, and shades picked for warm and deep undertones.',
  /** Leave a value empty ('') to hide that link */
  social: {
    instagram: 'https://instagram.com/',
    youtube: '',
    facebook: '',
  },
  /**
   * Store promises shown above the footer.
   * Only list what is true for your store.
   * icon: 'truck' | 'cash' | 'returns' | 'cruelty-free' | 'secure' | 'leaf'
   */
  promises: [
    // {
    //   icon: 'truck',
    //   title: 'Free shipping over ₹999',
    //   text: 'Delivered across India in 3 to 7 days.',
    // },
    {
      icon: 'cash',
      title: 'Cash on delivery',
      text: 'Pay when your order reaches you.',
    },
    {
      icon: 'returns',
      title: '7-day returns',
      text: 'Unopened products, no questions asked.',
    },
    {
      icon: 'cruelty-free',
      title: 'Cruelty-free',
      text: 'Never tested on animals.',
    },
  ],
  /** Copy for the home page sections */
  home: {
    heroTitle: 'Made for skin that lives in Indian weather',
    heroText:
      'Light textures that sit well in heat and humidity, ingredients we can explain, and shades chosen for warm and deep undertones.',
    routineTitle: 'A routine in three steps',
    routine: [
      {
        title: 'Cleanse',
        text: 'Wash off sunscreen, sweat and the day without leaving skin tight.',
        link: { label: 'Shop cleansers', href: '/shop?q=cleanser' },
      },
      {
        title: 'Treat',
        text: 'A few drops of serum or face oil for the one thing you want to change.',
        link: { label: 'Shop serums and oils', href: '/shop?q=oil' },
      },
      {
        title: 'Protect',
        text: 'Sunscreen every morning, even indoors. It is the step that shows over years.',
        link: { label: 'Shop sunscreen', href: '/shop?q=sunscreen' },
      },
    ],
    ingredientsTitle: 'What goes in',
    ingredientsText:
      'We keep our formulas short and name every active on the front of the pack, so you know what you are putting on your skin.',
    ingredients: [
      { name: 'Saffron', note: 'For an even, brighter-looking tone.' },
      { name: 'Rose water', note: 'To calm and hydrate after cleansing.' },
      {
        name: 'Niacinamide',
        note: 'To refine pores and fade marks over time.',
      },
      {
        name: 'Kokum butter',
        note: 'Softens lips and keeps colour comfortable for hours.',
      },
    ],
    helpTitle: 'Not sure where to start?',
    helpText:
      'Tell us about your skin type and what bothers you most, and we will suggest a routine.',
  },
}

export type Brand = typeof brand
