import type { Metadata } from 'next'

import { brand } from '@/brand'
import { FormBlock } from '@/blocks/Form/Component'
import configPromise from '@payload-config'
import type { Form as FormType } from '@payloadcms/plugin-form-builder/types'
import { Clock, Mail, Phone } from 'lucide-react'
import { getPayload } from 'payload'
import React from 'react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Contact us',
  description: `Questions about an order or a product? Write to ${brand.name}.`,
}

/**
 * Shows the contact form you manage in Admin → Forms.
 * Fields, button text, success message and emails all come from the admin panel.
 *
 * If several forms have "contact" in their title (for example an old demo "Contact Form"
 * and your own), the one you saved most recently is used.
 */
async function getContactForm() {
  try {
    const payload = await getPayload({ config: configPromise })
    const byTitle = await payload.find({
      collection: 'forms',
      depth: 0,
      limit: 1,
      sort: '-updatedAt',
      where: { title: { like: 'contact' } },
    })
    if (byTitle.docs[0]) return byTitle.docs[0]

    const latest = await payload.find({
      collection: 'forms',
      depth: 0,
      limit: 1,
      sort: '-updatedAt',
    })
    return latest.docs[0] || null
  } catch {
    return null
  }
}

export default async function ContactPage() {
  const form = await getContactForm()

  const details = [
    { Icon: Mail, label: 'Email', value: brand.email, href: `mailto:${brand.email}` },
    ...(brand.phone
      ? [
          {
            Icon: Phone,
            label: 'Phone',
            value: brand.phone,
            href: `tel:${brand.phone.replace(/\s/g, '')}`,
          },
        ]
      : []),
    ...(brand.supportHours ? [{ Icon: Clock, label: 'Hours', value: brand.supportHours }] : []),
  ]

  return (
    <div className="container grid gap-10 py-10 md:py-14 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        <h1 className="text-title text-cocoa">Contact us</h1>
        <p className="mt-3 max-w-md text-taupe md:text-lg">
          Questions about an order, a product or which shade to pick? Send us a message and we will
          get back to you.
        </p>

        <ul className="mt-8 flex flex-col gap-4">
          {details.map(({ Icon, label, value, href }) => (
            <li className="flex items-center gap-4" key={label}>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-petal text-rose-deep">
                <Icon className="size-5" strokeWidth={1.75} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-taupe">{label}</span>
                {href ? (
                  <a className="font-semibold text-cocoa hover:underline" href={href}>
                    {value}
                  </a>
                ) : (
                  <span className="font-semibold text-cocoa">{value}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-7">
        {form ? (
          <FormBlock enableIntro={false} form={form as unknown as FormType} withContainer={false} />
        ) : (
          <div className="rounded-2xl border border-dashed border-line p-8 text-taupe">
            The contact form is not set up yet. Create a form in Admin → Forms, or write to us at{' '}
            <a className="text-cocoa underline" href={`mailto:${brand.email}`}>
              {brand.email}
            </a>
            .
          </div>
        )}
      </div>
    </div>
  )
}
