'use server'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { deliver, runAfterResponse } from '@/email/send'
import { newsletterWelcomeEmail } from '@/email/templates'

export type SubscribeResult = { ok: true } | { ok: false; error: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Saves a newsletter sign-up. Signing up twice is treated as success. */
export async function subscribe(formData: FormData): Promise<SubscribeResult> {
  const email = String(formData.get('email') || '')
    .trim()
    .toLowerCase()
  // Hidden field that people never fill in; bots usually do
  const trap = String(formData.get('company') || '')
  const source = String(formData.get('source') || 'footer').slice(0, 60)

  if (trap) return { ok: true }
  if (!email || email.length > 254 || !EMAIL.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' }
  }

  try {
    const payload = await getPayload({ config: configPromise })
    const existing = await payload.count({
      collection: 'subscribers',
      overrideAccess: true,
      where: { email: { equals: email } },
    })
    if (existing.totalDocs === 0) {
      await payload.create({
        collection: 'subscribers',
        data: { email, source },
        overrideAccess: true,
      })
      runAfterResponse(payload, `newsletter ${email}`, () =>
        deliver(payload, email, newsletterWelcomeEmail()),
      )
    }
    return { ok: true }
  } catch {
    return {
      ok: false,
      error: 'Something went wrong. Please try again in a moment.',
    }
  }
}
