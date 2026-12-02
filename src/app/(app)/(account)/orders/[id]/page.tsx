import type { Order } from '@/payload-types'
import type { Metadata } from 'next'

import { Price } from '@/components/Price'
import { formatDateTime } from '@/utilities/formatDateTime'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  Banknote,
  CalendarDays,
  ChevronLeftIcon,
  Mail,
  PartyPopper,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { brand } from '@/brand'
import { ProductItem } from '@/components/ProductItem'
import { headers as getHeaders } from 'next/headers.js'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { OrderStatus } from '@/components/OrderStatus'
import { AddressItem } from '@/components/addresses/AddressItem'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ email?: string; accessToken?: string }>
}

export default async function Order({ params, searchParams }: PageProps) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  const { id } = await params
  const { email = '', accessToken = '' } = await searchParams

  let order: Order | null = null

  try {
    const {
      docs: [orderResult],
    } = await payload.find({
      collection: 'orders',
      user,
      overrideAccess: !Boolean(user),
      depth: 2,
      where: {
        and: [
          {
            id: {
              equals: id,
            },
          },
          ...(user
            ? [
                {
                  customer: {
                    equals: user.id,
                  },
                },
              ]
            : [
                {
                  accessToken: {
                    equals: accessToken,
                  },
                },
                ...(email
                  ? [
                      {
                        customerEmail: {
                          equals: email,
                        },
                      },
                    ]
                  : []),
              ]),
        ],
      },
      select: {
        amount: true,
        currency: true,
        items: true,
        customerEmail: true,
        customer: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        shippingAddress: true,
        courier: true,
        trackingNumber: true,
        trackingURL: true,
      },
    })

    const canAccessAsGuest =
      !user &&
      email &&
      accessToken &&
      orderResult &&
      orderResult.customerEmail &&
      orderResult.customerEmail === email
    const canAccessAsUser =
      user &&
      orderResult &&
      orderResult.customer &&
      (typeof orderResult.customer === 'object'
        ? orderResult.customer.id
        : orderResult.customer) === user.id

    if (orderResult && (canAccessAsGuest || canAccessAsUser)) {
      order = orderResult
    }
  } catch (error) {
    console.error(error)
  }

  if (!order) {
    notFound()
  }

  const isRecent = Date.now() - new Date(order.createdAt).getTime() < 1000 * 60 * 60
  const itemCount = order.items?.reduce((total, item) => total + (item.quantity || 0), 0) || 0

  return (
    <div>
      {user ? (
        <Link
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-taupe hover:text-cocoa"
          href="/orders"
        >
          <ChevronLeftIcon className="size-4" strokeWidth={1.5} />
          All orders
        </Link>
      ) : null}

      {isRecent && order.status === 'processing' ? (
        <div className="mb-8 flex items-start gap-4 rounded-md bg-petal px-6 py-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ivory text-rose-deep">
            <PartyPopper className="size-5" strokeWidth={1.5} />
          </span>
          <div>
            <p className="font-display text-2xl text-cocoa">Thank you for your order</p>
            <p className="mt-1 text-taupe">
              We have emailed you a confirmation and will write again when it ships. Please keep{' '}
              {order.amount ? (
                <Price amount={order.amount} as="span" className="font-medium text-cocoa" />
              ) : (
                'the amount'
              )}{' '}
              ready in cash for the delivery partner.
            </p>
          </div>
        </div>
      ) : null}

      <div className="mb-8 flex flex-wrap items-center gap-4">
        <h2 className="font-display text-3xl text-cocoa">{`Order #${order.id}`}</h2>
        {order.status && <OrderStatus status={order.status} />}
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <section className="rounded-md border border-line bg-card p-6 lg:col-span-7">
          <h3 className="mb-5 flex items-center gap-2 text-[0.9375rem] font-medium text-cocoa">
            <ShoppingBag className="size-[1.1rem] text-rose-deep" strokeWidth={1.5} />
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </h3>
          <ul className="flex flex-col divide-y divide-line">
            {order.items?.map((item, index) => {
              if (typeof item.product === 'string') return null

              if (!item.product || typeof item.product !== 'object') {
                return (
                  <li className="py-4 text-taupe" key={index}>
                    This product is no longer available.
                  </li>
                )
              }

              const variant =
                item.variant && typeof item.variant === 'object' ? item.variant : undefined

              return (
                <li className="py-4 first:pt-0 last:pb-0" key={item.id}>
                  <ProductItem product={item.product} quantity={item.quantity} variant={variant} />
                </li>
              )
            })}
          </ul>
        </section>

        <aside className="flex flex-col gap-6 lg:col-span-5">
          <section className="rounded-md border border-line bg-card p-6">
            <dl className="flex flex-col gap-4 text-[0.9375rem]">
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-taupe">
                  <CalendarDays className="size-4" strokeWidth={1.5} />
                  Placed on
                </dt>
                <dd>
                  <time dateTime={order.createdAt}>
                    {formatDateTime({
                      date: order.createdAt,
                      format: 'dd MMM yyyy',
                    })}
                  </time>
                </dd>
              </div>
              {order.customerEmail ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2 text-taupe">
                    <Mail className="size-4" strokeWidth={1.5} />
                    Email
                  </dt>
                  <dd className="truncate">{order.customerEmail}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-taupe">
                  <Banknote className="size-4" strokeWidth={1.5} />
                  Payment
                </dt>
                <dd>Cash on delivery</dd>
              </div>
              {order.status === 'shipped' && (order.courier || order.trackingNumber) ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2 text-taupe">
                    <Truck className="size-4" strokeWidth={1.5} />
                    Tracking
                  </dt>
                  <dd className="truncate text-right">
                    {order.trackingURL ? (
                      <a
                        className="text-cocoa underline underline-offset-4"
                        href={order.trackingURL}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        {[order.courier, order.trackingNumber].filter(Boolean).join(' · ') ||
                          'Track'}
                      </a>
                    ) : (
                      [order.courier, order.trackingNumber].filter(Boolean).join(' · ')
                    )}
                  </dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
                <dt className="font-medium">
                  {order.status === 'completed'
                    ? 'Paid in cash'
                    : order.status === 'cancelled' || order.status === 'refunded'
                      ? 'Order total'
                      : 'To pay on delivery'}
                </dt>
                <dd>
                  {order.amount ? (
                    <Price amount={order.amount} className="font-display text-2xl" />
                  ) : null}
                </dd>
              </div>
            </dl>
          </section>

          {order.shippingAddress ? (
            <section className="rounded-md border border-line bg-card p-6">
              <h3 className="mb-4 text-[0.9375rem] font-medium text-cocoa">Delivering to</h3>
              {/* @ts-expect-error - some kind of type hell */}
              <AddressItem address={order.shippingAddress} hideActions />
            </section>
          ) : null}

          <p className="text-sm text-taupe">
            Need help with this order? Write to{' '}
            <a
              className="text-cocoa underline underline-offset-4"
              href={`mailto:${brand.email}?subject=Order%20${order.id}`}
            >
              {brand.email}
            </a>
          </p>
        </aside>
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params

  return {
    description: `Order details for order ${id}.`,
    openGraph: mergeOpenGraph({
      title: `Order ${id}`,
      url: `/orders/${id}`,
    }),
    title: `Order ${id}`,
  }
}
