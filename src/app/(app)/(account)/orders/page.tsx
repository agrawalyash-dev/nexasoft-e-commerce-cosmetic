import type { Order } from '@/payload-types'
import type { Metadata } from 'next'

import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

import { OrderItem } from '@/components/OrderItem'
import { headers as getHeaders } from 'next/headers'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Package } from 'lucide-react'
import Link from 'next/link'

export default async function Orders() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  let orders: Order[] | null = null

  if (!user) {
    redirect(`/login?warning=${encodeURIComponent('Log in to see your orders.')}`)
  }

  try {
    const ordersResult = await payload.find({
      collection: 'orders',
      limit: 0,
      pagination: false,
      user,
      overrideAccess: false,
      where: {
        customer: {
          equals: user?.id,
        },
      },
    })

    orders = ordersResult?.docs || []
  } catch (error) {}

  return (
    <>
      <section className="rounded-md border border-line bg-card p-6 md:p-8">
        <h2 className="mb-6 font-display text-2xl text-cocoa">Orders</h2>
        {!orders || !Array.isArray(orders) || orders.length === 0 ? (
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
  description: 'Your orders.',
  openGraph: mergeOpenGraph({
    title: 'Orders',
    url: '/orders',
  }),
  title: 'Orders',
}
