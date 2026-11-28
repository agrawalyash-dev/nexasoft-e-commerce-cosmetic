import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'

/**
 * Newsletter sign-ups from the storefront. Customers never read or write this
 * through the API: the sign-up form uses a server action with the Local API.
 */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  labels: { singular: 'Subscriber', plural: 'Subscribers' },
  admin: {
    group: 'Ecommerce',
    useAsTitle: 'email',
    defaultColumns: ['email', 'source', 'createdAt'],
    description: 'People who signed up for the newsletter. Export them from here.',
  },
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: adminOnly,
    update: adminOnly,
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'source',
      type: 'text',
      admin: { readOnly: true, description: 'Where on the site they signed up.' },
    },
  ],
  timestamps: true,
}
