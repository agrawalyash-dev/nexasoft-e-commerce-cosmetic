import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { publicAccess } from '@/access/publicAccess'
import { adminOrSelf } from '@/access/adminOrSelf'
import { checkRole } from '@/access/utilities'

import { deliver, runAfterResponse } from '@/email/send'
import { resetPasswordEmail, welcomeEmail } from '@/email/templates'
import { getServerSideURL } from '@/utilities/getURL'

import { ensureFirstUserIsAdmin } from './hooks/ensureFirstUserIsAdmin'

const sendWelcomeEmail: CollectionAfterChangeHook = ({ doc, operation, req }) => {
  if (operation !== 'create' || req.context?.skipWelcomeEmail) return doc
  const roles = (doc.roles as string[] | undefined) ?? []
  if (roles.includes('admin') || !doc.email) return doc

  const email = doc.email as string
  const name = doc.name as string | undefined
  runAfterResponse(req.payload, `welcome ${email}`, () =>
    deliver(req.payload, email, welcomeEmail({ name })),
  )
  return doc
}

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: ({ req: { user } }) => checkRole(['admin'], user),
    create: publicAccess,
    delete: adminOnly,
    read: adminOrSelf,
    unlock: adminOnly,
    update: adminOrSelf,
  },
  admin: {
    group: 'Users',
    defaultColumns: ['name', 'email', 'roles'],
    useAsTitle: 'name',
  },
  auth: {
    tokenExpiration: 1209600,
    forgotPassword: {
      // Links to the storefront reset page instead of the admin panel.
      generateEmailHTML: (args) => {
        const token = args?.token ?? ''
        const user = args?.user as { name?: string; roles?: string[] } | undefined
        const base = getServerSideURL().replace(/\/$/, '')
        const url = user?.roles?.includes('admin')
          ? `${base}/admin/reset/${token}`
          : `${base}/reset-password?token=${encodeURIComponent(token)}`
        return resetPasswordEmail({ url, name: user?.name }).html
      },
      generateEmailSubject: () => resetPasswordEmail({ url: '' }).subject,
    },
  },
  hooks: {
    afterChange: [sendWelcomeEmail],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'roles',
      type: 'select',
      access: {
        create: adminOnlyFieldAccess,
        read: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
      },
      defaultValue: ['customer'],
      hasMany: true,
      hooks: {
        beforeChange: [ensureFirstUserIsAdmin],
      },
      options: [
        {
          label: 'admin',
          value: 'admin',
        },
        {
          label: 'customer',
          value: 'customer',
        },
      ],
    },
    {
      name: 'orders',
      type: 'join',
      collection: 'orders',
      on: 'customer',
      admin: {
        allowCreate: false,
        defaultColumns: ['id', 'createdAt', 'total', 'currency', 'items'],
      },
    },
    {
      name: 'cart',
      type: 'join',
      collection: 'carts',
      on: 'customer',
      // The storefront treats `cart.docs[0]` as the user's active cart (on page
      // load and after login). Purchased carts must never be picked, otherwise
      // new items get added to an already-ordered cart and checkout fails with
      // "This cart has already been ordered."
      where: {
        purchasedAt: { exists: false },
      },
      defaultSort: '-updatedAt',
      admin: {
        allowCreate: false,
        defaultColumns: ['id', 'createdAt', 'total', 'currency', 'items'],
      },
    },
    {
      name: 'addresses',
      type: 'join',
      collection: 'addresses',
      on: 'customer',
      admin: {
        allowCreate: false,
        defaultColumns: ['id'],
      },
    },
  ],
}
