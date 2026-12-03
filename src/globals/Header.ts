import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { link } from '@/fields/link'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
    update: adminOnly,
  },
  hooks: {
    afterChange: [revalidateGlobal('header')],
  },
  fields: [
    {
      name: 'navItems',
      type: 'array',
      label: 'Menu links',
      admin: {
        description:
          'Links in the main menu, in this order. Changes show on the site straight after you save. Leave empty to use the default menu (Shop, Categories, New in, Blog, Contact).',
      },
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 7,
    },
  ],
}
