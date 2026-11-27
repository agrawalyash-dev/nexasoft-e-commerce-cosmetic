import { slugField } from 'payload'
import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'

export const Categories: CollectionConfig = {
  slug: 'categories',
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: () => true,
    update: adminOnly,
  },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    // Show the image thumbnail in the admin list view
    defaultColumns: ['image', 'title', 'slug', 'updatedAt'],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Shown on the home page "Shop by category" cards and at the top of the category page in the shop. A square or 4:5 portrait photo works best (at least 800px wide).',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      maxLength: 200,
      admin: {
        description: 'Optional one-line intro shown under the category name in the shop.',
      },
    },
    slugField({
      position: undefined,
    }),
  ],
}
