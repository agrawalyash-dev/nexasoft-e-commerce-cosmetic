/**
 * Everything that names or describes the store lives here.
 * Change the values in this file and the whole storefront updates.
 *
 * Copy is based on the Nupur packaging: natural, herbal, organic,
 * no parabens, no sulfates, no added chemicals.
 */
export type PromiseIcon = 'truck' | 'cash' | 'returns' | 'cruelty-free' | 'secure' | 'leaf'

export type BrandConfig = {
  name: string
  tagline: string
  /** Tiny line under the logo in the desktop header. Set to '' to hide. */
  logoTagline?: string
  announcement?: string
  email: string
  phone?: string
  supportHours?: string
  about: string
  social: { instagram?: string; youtube?: string; facebook?: string }
  promises: { icon: PromiseIcon; title: string; text: string }[]
  home: {
    /**
     * Photos used until you upload your own in Admin → Home page.
     * Free to use under the Unsplash licence (unsplash.com/license).
     */
    heroPhoto: { src: string; alt: string }
    storyPhoto: { src: string; alt: string }
    heroEyebrow: string
    /** Second link next to "Shop now" */
    heroSecondaryLink: { label: string; href: string }
    /** Wrap words in *asterisks* to show them in italic */
    heroTitle: string
    heroText: string
    categoriesEyebrow: string
    categoriesTitle: string
    categoriesText: string
    storyEyebrow: string
    storyTitle: string
    storyText: string
    storyLink: { label: string; href: string }
    reviewsEyebrow: string
    reviewsTitle: string
    routineTitle: string
    routine: { title: string; text: string; link: { label: string; href: string } }[]
    ingredientsEyebrow: string
    ingredientsTitle: string
    ingredientsText: string
    ingredients: { name: string; note: string }[]
    helpTitle: string
    helpText: string
  }
  newsletter: { eyebrow: string; title: string; text: string }
}

export const brand: BrandConfig = {
  name: 'Nupur',
  /** Short line used in page titles and the footer */
  tagline: 'Natural skin care for a healthy glow',
  logoTagline: 'Natural skin care',
  /**
   * Extra message for the scrolling bar above the header, shown next to the store promises.
   * Only write offers that are true for your store. Set to '' to hide it.
   */
  // announcement: 'Free shipping on orders above ₹999',
  /** Shown in the footer and on the contact links */
  // TODO: replace with your real support email and phone number
  email: 'care@nupur.store',
  phone: '+91 00000 00000',
  /** When customers can reach you. Set to '' to hide. */
  supportHours: 'Monday to Saturday, 10am to 6pm',
  /** Two or three lines about the brand, shown in the footer */
  about:
    'Natural, herbal and organic skin care, made without parabens, sulfates or added chemicals. For a healthy glow, every day.',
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
      icon: 'leaf',
      title: 'Natural · Herbal · Organic',
      text: 'Made with ingredients from nature.',
    },
    {
      icon: 'secure',
      title: 'No parabens, no sulfates',
      text: 'And no added chemicals.',
    },
  ],
  /** Copy for the home page sections */
  home: {
    heroPhoto: {
      src: 'https://images.unsplash.com/photo-1728727242233-0924178c1fb1?auto=format&fit=crop&w=2400&q=80',
      alt: 'Smiling woman in white touching her glowing skin',
    },
    storyPhoto: {
      src: 'https://images.unsplash.com/photo-1598528738936-c50861cc75a9?auto=format&fit=crop&w=1600&q=80',
      alt: 'Skincare and makeup arranged on a clear tray',
    },
    heroEyebrow: 'Natural · Herbal · Organic',
    heroSecondaryLink: { label: 'Our story', href: '/#our-story' },
    heroTitle: 'Your *healthy glow*, naturally.',
    heroText:
      'Gentle herbal skin care made with no parabens, no sulfates and no added chemicals. Simple care your skin will love, every single day.',
    categoriesEyebrow: 'Find your favourites',
    categoriesTitle: 'Shop by category',
    categoriesText: 'Little essentials for your everyday rituals.',
    storyEyebrow: 'Our philosophy',
    storyTitle: 'Beauty rooted in *nature*.',
    storyText:
      'We believe skin care should be gentle, honest and close to nature. That is why every Nupur product is natural, herbal and organic, and made without parabens, sulfates or added chemicals. Nothing your skin does not need.',
    storyLink: { label: 'Shop the range', href: '/shop' },
    reviewsEyebrow: 'Loved by our customers',
    reviewsTitle: 'In their words',
    /** Steps for a routine section on the home page. Leave empty ([]) to hide it. */
    routineTitle: 'Your daily ritual',
    routine: [],
    ingredientsEyebrow: 'Clean by promise',
    ingredientsTitle: 'What is in, and what is not',
    ingredientsText:
      'Every promise on our label, in plain words. Gentle, natural care with nothing your skin does not need.',
    ingredients: [
      { name: 'Natural', note: 'Made with ingredients that come from nature.' },
      { name: 'Herbal', note: 'Blended with herbal extracts, the traditional way.' },
      { name: 'Organic', note: 'Organic ingredients, grown without harsh chemicals.' },
      { name: 'No parabens', note: 'No paraben preservatives in any formula.' },
      { name: 'No sulfates', note: 'No harsh sulfate cleansing agents.' },
      { name: 'No added chemicals', note: 'Nothing artificial added for the sake of it.' },
    ],
    helpTitle: 'Not sure where to start?',
    helpText:
      'Tell us about your skin type and what bothers you most, and we will suggest a routine.',
  },
  /** Sign-up band above the footer */
  newsletter: {
    eyebrow: 'A little love in your inbox',
    title: 'Stay in the *glow*.',
    text: 'New launches, gentle skin care tips and members-only offers. One email a fortnight, never more.',
  },
}

export type Brand = typeof brand
