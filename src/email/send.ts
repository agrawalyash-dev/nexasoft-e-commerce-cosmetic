import { after } from 'next/server'
import type { Payload } from 'payload'

import { brand } from '@/brand'
import type { Media, Order, Product, User, Variant, VariantOption } from '@/payload-types'

import { absoluteURL, type EmailAddress, type EmailLineItem, siteURL } from './components'
import {
  newOrderAdminEmail,
  type OrderEmailData,
  orderCancelledEmail,
  orderDeliveredEmail,
  orderPlacedEmail,
  orderRefundedEmail,
  orderShippedEmail,
  type RenderedEmail,
} from './templates'

/**
 * Runs `task` after the HTTP response has been sent (and after the database
 * transaction that created the data has committed). Falls back to running it
 * straight away outside a Next.js request, e.g. in seed scripts.
 */
export const runAfterResponse = (payload: Payload, label: string, task: () => Promise<void>) => {
  const safeTask = async () => {
    try {
      await task()
    } catch (err) {
      payload.logger.error({ err, msg: `[email] ${label} failed` })
    }
  }

  try {
    after(safeTask)
  } catch {
    // Not inside a request (scripts, tests): send right away.
    void safeTask()
  }
}

/** Sends one email and never throws, so a mail problem can never break checkout. */
export const deliver = async (
  payload: Payload,
  to: string | string[],
  email: RenderedEmail,
  extra: { replyTo?: string } = {},
) => {
  const recipients = (Array.isArray(to) ? to : [to]).map((r) => r.trim()).filter(Boolean)
  if (!recipients.length) return
  try {
    await payload.sendEmail({
      to: recipients,
      subject: email.subject,
      html: email.html,
      text: email.text,
      replyTo: extra.replyTo ?? brand.email,
    })
  } catch (err) {
    payload.logger.error({
      err,
      msg: `[email] Could not send "${email.subject}" to ${recipients.join(', ')}`,
    })
  }
}

/** Where new-order alerts go. Comma separated list allowed. */
export const storeNotificationRecipients = (): string[] =>
  (process.env.ORDER_NOTIFICATION_EMAIL || brand.email)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

/* ------------------------------------------------------------------ */
/* Loading an order into the shape the templates need                  */
/* ------------------------------------------------------------------ */

const cloudinaryThumb = (url: string) =>
  url.includes('res.cloudinary.com') && url.includes('/upload/')
    ? url.replace('/upload/', '/upload/c_fill,w_128,h_160,q_auto,f_jpg/')
    : url

const imageFor = (product: Product, variant?: Variant | null): string | null => {
  let image: Media | number | null | undefined = product.gallery?.[0]?.image ?? product.meta?.image

  if (variant && Array.isArray(variant.options)) {
    const optionIDs = variant.options.map((o) => (typeof o === 'object' ? o.id : o))
    const match = product.gallery?.find((g) => {
      const id = typeof g.variantOption === 'object' ? g.variantOption?.id : g.variantOption
      return id !== undefined && id !== null && optionIDs.includes(id as number)
    })
    if (match?.image) image = match.image
  }

  const url = image && typeof image === 'object' ? absoluteURL(image.url) : null
  return url ? cloudinaryThumb(url) : null
}

export const loadOrderEmailData = async (
  payload: Payload,
  orderID: string | number,
): Promise<OrderEmailData | null> => {
  const result = await payload.find({
    collection: 'orders',
    depth: 2,
    limit: 1,
    overrideAccess: true,
    pagination: false,
    where: { id: { equals: orderID } },
  })
  const order = result.docs[0] as Order | undefined
  if (!order) return null

  const customer =
    order.customer && typeof order.customer === 'object' ? (order.customer as User) : null
  const recipient = order.customerEmail || customer?.email || ''
  const address = (order.shippingAddress || null) as EmailAddress | null

  const items: EmailLineItem[] = (order.items || []).map((item) => {
    const product =
      item.product && typeof item.product === 'object' ? (item.product as Product) : null
    const variant =
      item.variant && typeof item.variant === 'object' ? (item.variant as Variant) : null

    const options = variant?.options
      ?.map((o) => (typeof o === 'object' ? (o as VariantOption).label : null))
      .filter(Boolean)
      .join(', ')

    const unitPrice = variant?.priceInINR ?? product?.priceInINR ?? null

    return {
      title: product?.title || 'Product no longer available',
      options: options || null,
      quantity: item.quantity || 1,
      unitPrice: typeof unitPrice === 'number' ? unitPrice : null,
      imageURL: product ? imageFor(product, variant) : null,
      productURL: product?.slug ? siteURL(`/products/${product.slug}`) : null,
    }
  })

  const isGuest = !customer
  const orderURL =
    isGuest && order.accessToken && recipient
      ? siteURL(
          `/orders/${order.id}?email=${encodeURIComponent(recipient)}&accessToken=${encodeURIComponent(order.accessToken)}`,
        )
      : siteURL(`/orders/${order.id}`)

  const customerName =
    [address?.firstName, address?.lastName].filter(Boolean).join(' ') || customer?.name || null

  return {
    id: order.id,
    createdAt: order.createdAt,
    status: order.status,
    amount: order.amount,
    customerEmail: recipient,
    customerName,
    customerPhone: address?.phone || null,
    isGuest,
    items,
    shippingAddress: address,
    orderURL,
    paymentLabel: 'Cash on delivery',
    courier: order.courier,
    trackingNumber: order.trackingNumber,
    trackingURL: order.trackingURL,
    cancellationReason: order.cancellationReason,
  }
}

/* ------------------------------------------------------------------ */
/* Order emails                                                         */
/* ------------------------------------------------------------------ */

/** Customer confirmation + store alert, sent once the order is committed. */
export const queueOrderPlacedEmails = (payload: Payload, orderID: string | number) => {
  runAfterResponse(payload, `order placed #${orderID}`, async () => {
    const data = await loadOrderEmailData(payload, orderID)
    if (!data) {
      payload.logger.warn(`[email] Order #${orderID} not found after checkout, no emails sent.`)
      return
    }

    await Promise.all([
      data.customerEmail ? deliver(payload, data.customerEmail, orderPlacedEmail(data)) : undefined,
      deliver(
        payload,
        storeNotificationRecipients(),
        newOrderAdminEmail({
          ...data,
          adminURL: siteURL(`/admin/collections/orders/${data.id}`),
        }),
        { replyTo: data.customerEmail || undefined },
      ),
    ])
  })
}

const statusTemplates: Record<string, (o: OrderEmailData) => RenderedEmail> = {
  shipped: orderShippedEmail,
  completed: orderDeliveredEmail,
  cancelled: orderCancelledEmail,
  refunded: orderRefundedEmail,
}

export const hasStatusEmail = (status?: string | null) => Boolean(status && statusTemplates[status])

/** Emails the customer about a status change. Skips if the status changed again meanwhile. */
export const queueOrderStatusEmail = (
  payload: Payload,
  orderID: string | number,
  status: string,
) => {
  const template = statusTemplates[status]
  if (!template) return

  runAfterResponse(payload, `order #${orderID} ${status}`, async () => {
    const data = await loadOrderEmailData(payload, orderID)
    if (!data || data.status !== status || !data.customerEmail) return
    await deliver(payload, data.customerEmail, template(data))
  })
}
