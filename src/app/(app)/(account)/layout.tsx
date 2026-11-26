import type { ReactNode } from 'react'

import { AccountNav } from '@/components/AccountNav'
import { RenderParams } from '@/components/RenderParams'
import configPromise from '@payload-config'
import { headers as getHeaders } from 'next/headers.js'
import { getPayload } from 'payload'

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  const name = user && 'name' in user && typeof user.name === 'string' ? user.name : ''

  return (
    <div className="container pb-20 pt-10 md:pt-14">
      {user ? (
        <div className="mb-8 md:mb-12">
          <p className="text-taupe">{name ? `Hello, ${name.split(' ')[0]}` : 'Hello'}</p>
          <h1 className="mt-1 font-display text-title text-cocoa">Your account</h1>
        </div>
      ) : null}

      <RenderParams />

      <div className="flex flex-col gap-8 md:flex-row md:gap-12">
        {user && <AccountNav className="md:w-56 md:shrink-0" />}
        <div className="flex min-w-0 grow flex-col gap-8">{children}</div>
      </div>
    </div>
  )
}
