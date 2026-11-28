import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { revalidatePath } from 'next/cache'

/**
 * Photos and headline text for the home page. Every field is optional:
 * anything left empty falls back to the copy in src/brand.ts.
 */
export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Home page',
  admin: {
    group: 'Content',
    description: 'Hero and story photos for the home page. Leave text empty to use the defaults.',
  },
  access: {
    read: () => true,
    update: adminOnly,
  },
  hooks: {
    afterChange: [
      () => {
        try {
          revalidatePath('/')
        } catch {
          // Not inside a Next.js request (for example a seed script)
        }
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'Large photo at the top of the home page. Landscape, at least 2000px wide. Keep the subject on the right so the headline stays readable.',
              },
            },
            {
              name: 'heroEyebrow',
              type: 'text',
              admin: {
                description: 'Small line above the headline, e.g. "New: Kesar Glow Serum".',
              },
            },
            {
              name: 'heroTitle',
              type: 'text',
              admin: {
                description:
                  'Headline. Wrap words in *asterisks* to show them in italic, e.g. "Skincare for *Indian* weather".',
              },
            },
            { name: 'heroText', type: 'textarea' },
          ],
        },
        {
          label: 'Story',
          fields: [
            {
              name: 'storyImage',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Photo beside the brand story. Portrait or square works best.',
              },
            },
            { name: 'storyTitle', type: 'text', admin: { description: 'Supports *italic* too.' } },
            { name: 'storyText', type: 'textarea' },
          ],
        },
      ],
    },
  ],
}
