import type { Metadata } from 'next'

import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import React, { Suspense } from 'react'

import { ResetPasswordForm } from '@/components/forms/ResetPasswordForm'

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  )
}

export const metadata: Metadata = {
  description: 'Choose a new password for your account.',
  openGraph: mergeOpenGraph({
    title: 'Reset password',
    url: '/reset-password',
  }),
  robots: { index: false },
  title: 'Reset password',
}
