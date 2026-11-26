import type { Metadata } from 'next'

import { Button } from '@/components/ui/button'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import Link from 'next/link'
import { headers as getHeaders } from 'next/headers.js'
import configPromise from '@payload-config'
import { AccountForm } from '@/components/forms/AccountForm'
import { Order } from '@/payload-types'
import { OrderItem } from '@/components/OrderItem'
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import { Package } from 'lucide-react'

export default async function AccountPage() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  let orders: Order[] | null = null

  if (!user) {
    redirect(`/login?warning=${encodeURIComponent('Log in to see your account.')}`)
  }

  try {
    const ordersResult = await payload.find({
      collection: 'orders',
      limit: 5,
      user,
      overrideAccess: false,
      pagination: false,
      where: {
        customer: {
          equals: user?.id,
        },
      },
    })

    orders = ordersResult?.docs || []
  } catch (error) {
    // when deploying this template on Payload Cloud, this page needs to build before the APIs are live
    // so swallow the error here and simply render the page with fallback data where necessary
    // in production you may want to redirect to a 404  page or at least log the error somewhere
    // console.error(error)
  }

  return (
    <>
      <section className="rounded-md border border-line bg-card p-6 md:p-8">
        <h2 className="font-display text-2xl text-cocoa">Account details</h2>
        <p className="mb-8 mt-1 text-sm text-taupe">Update your name, email or password.</p>
        <AccountForm />
      </section>

      <section className="rounded-md border border-line bg-card p-6 md:p-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl text-cocoa">Recent orders</h2>
            <p className="mt-1 text-sm text-taupe">Your last five orders.</p>
          </div>
          {orders && orders.length > 0 ? (
            <Link
              className="shrink-0 text-[0.9375rem] text-cocoa underline decoration-cocoa/30 underline-offset-[6px] hover:decoration-cocoa"
              href="/orders"
            >
              See all orders
            </Link>
          ) : null}
        </div>

        {!orders || orders.length === 0 ? (
          <div className="flex flex-col items-start gap-4 rounded-md border border-dashed border-line px-5 py-6">
            <p className="flex items-center gap-3 text-taupe">
              <Package className="size-5 text-rose-deep" strokeWidth={1.5} />
              You have not placed an order yet.
            </p>
            <Button asChild size="sm">
              <Link href="/shop">Start shopping</Link>
            </Button>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {orders.map((order) => (
              <li key={order.id}>
                <OrderItem order={order} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

export const metadata: Metadata = {
  description: 'Create an account or log in to your existing account.',
  openGraph: mergeOpenGraph({
    title: 'Account',
    url: '/account',
  }),
  title: 'Account',
}
