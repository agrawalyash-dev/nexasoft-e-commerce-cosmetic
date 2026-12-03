import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { link } from '@/fields/link'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
    update: adminOnly,
  },
  hooks: {
    afterChange: [revalidateGlobal('footer')],
  },
  fields: [
    {
      name: 'navItems',
      type: 'array',
      label: 'Customer care links',
      admin: {
        description:
          'Links in the "Customer care" column of the footer, exactly as listed here. Changes show on the site straight after you save. Leave empty to use the defaults (My orders, Track an order, My account, Contact us).',
      },
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 8,
    },
  ],
}
