import { brand } from '@/brand'

import {
  addressBlock,
  addressLines,
  button,
  callout,
  card,
  divider,
  type EmailAddress,
  type EmailLineItem,
  esc,
  eyebrow,
  factRow,
  heading,
  helpLine,
  lineItems,
  link,
  money,
  paragraph,
  plain,
  siteURL,
  spacer,
  steps,
  subheading,
  totals,
} from './components'
import { layout } from './layout'

export type RenderedEmail = { subject: string; html: string; text: string }

export type OrderEmailData = {
  id: string | number
  createdAt: string
  status?: string | null
  amount?: number | null
  /** Who the customer email goes to */
  customerEmail: string
  customerName?: string | null
  customerPhone?: string | null
  isGuest: boolean
  items: EmailLineItem[]
  shippingAddress?: EmailAddress | null
  /** Link that opens the order on the site (includes the guest access token) */
  orderURL: string
  paymentLabel: string
  courier?: string | null
  trackingNumber?: string | null
  trackingURL?: string | null
  cancellationReason?: string | null
}

const dateIN = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))

const itemCount = (items: EmailLineItem[]) => items.reduce((n, i) => n + (i.quantity || 0), 0)

const textItems = (items: EmailLineItem[]) =>
  items
    .map(
      (i) =>
        `- ${i.title}${i.options ? ` (${i.options})` : ''} × ${i.quantity}${
          typeof i.unitPrice === 'number' ? `  ${money(i.unitPrice * i.quantity)}` : ''
        }`,
    )
    .join('\n')

const textFooter = () =>
  `\n—\n${brand.name} · ${brand.tagline}\n${brand.email}${brand.phone ? ` · ${brand.phone}` : ''}\n${siteURL('/')}`

const firstName = (name?: string | null) => (name || '').trim().split(/\s+/)[0] || ''

const orderSummaryCard = (order: OrderEmailData, totalLabel: string) =>
  card(
    `${subheading(`Your ${itemCount(order.items) === 1 ? 'item' : 'items'}`)}
     ${lineItems(order.items)}
     ${totals([
       { label: 'Subtotal', value: money(order.amount) },
       { label: 'Payment', value: order.paymentLabel },
       { label: totalLabel, value: money(order.amount), strong: true },
     ])}`,
  )

/* ------------------------------------------------------------------ */
/* Customer: order placed                                              */
/* ------------------------------------------------------------------ */

export const orderPlacedEmail = (order: OrderEmailData): RenderedEmail => {
  const name = firstName(order.customerName)
  const subject = `Order #${order.id} confirmed – pay ${money(order.amount)} on delivery`
  const preview = `Thank you${name ? `, ${name}` : ''}! We are packing your order. Keep ${money(order.amount)} ready for the delivery partner.`

  const body = `
    ${eyebrow('Order confirmed')}
    ${heading(name ? `Thank you, *${name}*.` : 'Thank you for your *order*.')}
    ${paragraph(
      `We have received your order and are getting it ready with care. We will email you again as soon as it ships.`,
    )}
    ${factRow([
      { label: 'Order', value: `#${order.id}` },
      { label: 'Placed on', value: dateIN(order.createdAt) },
      { label: 'Payment', value: order.paymentLabel },
    ])}
    ${callout({
      title: `Please keep ${money(order.amount)} ready`,
      body: `You pay in cash when your parcel arrives. Nothing has been charged online. Our delivery partner may call the phone number on your address before delivery.`,
    })}
    ${orderSummaryCard(order, 'To pay on delivery')}
    ${card(addressBlock('Delivering to', order.shippingAddress))}
    ${subheading('What happens *next*')}
    ${steps([
      {
        title: 'Order placed',
        text: 'We have your order and payment preference.',
        done: true,
      },
      {
        title: 'Packed and shipped',
        text: 'We pack it by hand and send you the tracking details.',
      },
      {
        title: 'Pay on delivery',
        text: `Hand ${money(order.amount)} to the delivery partner and enjoy.`,
      },
    ])}
    ${spacer(4)}
    ${button(order.orderURL, 'View your order')}
    ${divider(28)}
    ${helpLine(`Order #${order.id}`)}`

  const text = `Thank you${name ? `, ${name}` : ''}! Your order #${order.id} is confirmed.

Payment: ${order.paymentLabel}
Please keep ${money(order.amount)} ready. You pay in cash when your parcel arrives.

Items:
${textItems(order.items)}

To pay on delivery: ${money(order.amount)}

Delivering to:
${addressLines(order.shippingAddress).join('\n')}

View your order: ${order.orderURL}
${textFooter()}`

  return {
    subject,
    html: layout({
      preview,
      body,
      footnote: `You are receiving this because you placed an order at ${esc(brand.name)}.`,
    }),
    text,
  }
}

/* ------------------------------------------------------------------ */
/* Store: new order alert                                              */
/* ------------------------------------------------------------------ */

export const newOrderAdminEmail = (order: OrderEmailData & { adminURL: string }): RenderedEmail => {
  const subject = `New COD order #${order.id} · ${money(order.amount)} · ${itemCount(order.items)} item${itemCount(order.items) === 1 ? '' : 's'}`
  const preview = `${order.customerName || order.customerEmail} placed an order for ${money(order.amount)} (cash on delivery).`

  const body = `
    ${eyebrow('New order')}
    ${heading(`Order *#${order.id}* is in.`)}
    ${paragraph(`A new cash on delivery order was placed on ${esc(dateIN(order.createdAt))}. Pack it and mark it <strong>Shipped</strong> in the admin to let the customer know.`)}
    ${factRow([
      { label: 'Collect on delivery', value: money(order.amount) },
      { label: 'Items', value: String(itemCount(order.items)) },
      { label: 'Customer', value: order.isGuest ? 'Guest' : 'Registered' },
    ])}
    ${card(
      `${addressBlock('Ship to', order.shippingAddress)}
       ${spacer(14)}
       <p style="margin:0;font-size:14px;line-height:22px;">${link(`mailto:${order.customerEmail}`, order.customerEmail)}</p>`,
    )}
    ${orderSummaryCard(order, 'Collect in cash')}
    ${button(order.adminURL, 'Open order in admin')}`

  const text = `New cash on delivery order #${order.id}
Collect: ${money(order.amount)}
Customer: ${order.customerName || ''} <${order.customerEmail}>

Ship to:
${addressLines(order.shippingAddress).join('\n')}

Items:
${textItems(order.items)}

Open in admin: ${order.adminURL}`

  return {
    subject,
    html: layout({
      preview,
      body,
      footnote: 'Store notification. Sent to the order notification address.',
    }),
    text,
  }
}

/* ------------------------------------------------------------------ */
/* Customer: status updates                                            */
/* ------------------------------------------------------------------ */

export const orderShippedEmail = (order: OrderEmailData): RenderedEmail => {
  const name = firstName(order.customerName)
  const subject = `Your order #${order.id} is on its way`
  const preview = `Good news${name ? `, ${name}` : ''}! Your parcel has shipped. Keep ${money(order.amount)} ready for delivery.`

  const tracking =
    order.courier || order.trackingNumber || order.trackingURL
      ? card(
          `${subheading('Tracking')}
           ${factRow(
             [
               order.courier ? { label: 'Courier', value: order.courier } : null,
               order.trackingNumber
                 ? { label: 'Tracking number', value: order.trackingNumber }
                 : null,
             ].filter(Boolean) as { label: string; value: string }[],
           )}
           ${order.trackingURL ? button(order.trackingURL, 'Track your parcel') : ''}`,
        )
      : ''

  const body = `
    ${eyebrow('Shipped')}
    ${heading('Your glow is *on its way*.')}
    ${paragraph(`Your order <strong>#${esc(order.id)}</strong> has left us and is on its way to you. It usually arrives in a few days.`)}
    ${tracking}
    ${callout({
      title: `Pay ${money(order.amount)} on delivery`,
      body: 'Please keep the exact amount ready in cash. Make sure someone is available at the address and the phone is reachable.',
    })}
    ${steps([
      { title: 'Order placed', text: dateIN(order.createdAt), done: true },
      {
        title: 'Shipped',
        text: 'Your parcel is with our delivery partner.',
        done: true,
      },
      {
        title: 'Pay on delivery',
        text: `Hand ${money(order.amount)} to the delivery partner.`,
      },
    ])}
    ${card(addressBlock('Delivering to', order.shippingAddress))}
    ${button(order.orderURL, 'View your order', order.trackingURL ? 'outline' : 'dark')}
    ${divider(28)}
    ${helpLine(`Order #${order.id}`)}`

  const text = `Your order #${order.id} is on its way.
${order.courier ? `Courier: ${order.courier}\n` : ''}${order.trackingNumber ? `Tracking number: ${order.trackingNumber}\n` : ''}${order.trackingURL ? `Track: ${order.trackingURL}\n` : ''}
Please keep ${money(order.amount)} ready in cash for the delivery partner.

Delivering to:
${addressLines(order.shippingAddress).join('\n')}

View your order: ${order.orderURL}
${textFooter()}`

  return { subject, html: layout({ preview, body }), text }
}

export const orderDeliveredEmail = (order: OrderEmailData): RenderedEmail => {
  const name = firstName(order.customerName)
  const subject = `Delivered: your ${brand.name} order #${order.id}`
  const preview = `Your order has been delivered and your payment of ${money(order.amount)} received. We hope you love it.`
  const first = order.items.find((i) => i.productURL)
  const returnsPromise = brand.promises.find((p) => p.icon === 'returns')

  const body = `
    ${eyebrow('Delivered')}
    ${heading(name ? `Enjoy your glow, *${name}*.` : 'Enjoy your *glow*.')}
    ${paragraph(`Your order <strong>#${esc(order.id)}</strong> has been delivered. Thank you for shopping with us.`)}
    ${callout({
      tone: 'success',
      title: 'Payment received',
      body: `We have received ${money(order.amount)} in cash on delivery. Keep this email as your receipt.`,
    })}
    ${orderSummaryCard(order, 'Paid')}
    ${subheading('Tell us what you *think*')}
    ${paragraph('Your review helps others find the right care for their skin. It only takes a minute.', { muted: true })}
    ${button(first?.productURL ? `${first.productURL}#reviews` : order.orderURL, 'Write a review')}
    ${
      returnsPromise
        ? paragraph(
            `<strong>${esc(returnsPromise.title)}.</strong> ${esc(returnsPromise.text)} Reply to this email to start a return.`,
            {
              muted: true,
              small: true,
            },
          )
        : ''
    }
    ${divider(24)}
    ${helpLine(`Order #${order.id}`)}`

  const text = `Your order #${order.id} has been delivered.
Payment received: ${money(order.amount)} (cash on delivery).

Items:
${textItems(order.items)}

Write a review: ${first?.productURL || order.orderURL}
${textFooter()}`

  return { subject, html: layout({ preview, body }), text }
}

export const orderCancelledEmail = (order: OrderEmailData): RenderedEmail => {
  const subject = `Your order #${order.id} has been cancelled`
  const preview = `Order #${order.id} is cancelled. As it was cash on delivery, nothing was charged.`

  const body = `
    ${eyebrow('Order cancelled')}
    ${heading('Your order has been *cancelled*.')}
    ${paragraph(
      `Order <strong>#${esc(order.id)}</strong>, placed on ${esc(dateIN(order.createdAt))}, has been cancelled.${
        order.cancellationReason ? ` Reason: ${esc(order.cancellationReason)}` : ''
      }`,
    )}
    ${callout({
      tone: 'warning',
      title: 'Nothing to pay',
      body: 'This was a cash on delivery order, so no money was taken. If a parcel still reaches you, you can refuse it.',
    })}
    ${orderSummaryCard(order, 'Order value')}
    ${paragraph('Changed your mind, or was this a mistake? Your favourites are still waiting.', { muted: true })}
    ${button(siteURL('/shop'), 'Continue shopping')}
    ${divider(28)}
    ${helpLine(`Cancelled order #${order.id}`)}`

  const text = `Your order #${order.id} has been cancelled.${order.cancellationReason ? `\nReason: ${order.cancellationReason}` : ''}
This was a cash on delivery order, so nothing was charged.

Items:
${textItems(order.items)}

Shop again: ${siteURL('/shop')}
${textFooter()}`

  return { subject, html: layout({ preview, body }), text }
}

export const orderRefundedEmail = (order: OrderEmailData): RenderedEmail => {
  const subject = `Refund processed for order #${order.id}`
  const preview = `We have processed a refund of ${money(order.amount)} for order #${order.id}.`

  const body = `
    ${eyebrow('Refund processed')}
    ${heading('Your refund is *on its way*.')}
    ${paragraph(`We have processed a refund of <strong>${money(order.amount)}</strong> for order <strong>#${esc(order.id)}</strong>. As you paid in cash, our team will send it to the bank account or UPI ID you shared with us. It can take 5 to 7 working days to show up.`)}
    ${orderSummaryCard(order, 'Refund amount')}
    ${paragraph(`Have not shared your bank or UPI details yet? Reply to this email with them and we will take care of the rest.`, { muted: true })}
    ${divider(24)}
    ${helpLine(`Refund for order #${order.id}`)}`

  const text = `We have processed a refund of ${money(order.amount)} for order #${order.id}.
As you paid in cash, we will send it to the bank account or UPI ID you shared with us. It can take 5 to 7 working days.
Not shared your details yet? Reply to this email with them.
${textFooter()}`

  return { subject, html: layout({ preview, body }), text }
}

/* ------------------------------------------------------------------ */
/* Account and other emails                                            */
/* ------------------------------------------------------------------ */

export const welcomeEmail = ({ name }: { name?: string | null }): RenderedEmail => {
  const first = firstName(name)
  const subject = `Welcome to ${brand.name}`
  const preview = `Your account is ready. ${brand.tagline}.`

  const ingredients = brand.home.ingredients.slice(0, 3)

  const body = `
    ${eyebrow('Welcome')}
    ${heading(first ? `Hello, *${first}*.` : `Welcome to *${brand.name}*.`)}
    ${paragraph(`Your account is ready. ${esc(brand.about)}`)}
    ${paragraph('With your account you can check out faster, save delivery addresses, keep a wishlist and follow every order.', { muted: true })}
    ${button(siteURL('/shop'), 'Start shopping')}
    ${spacer(12)}
    ${card(
      `${subheading(plain(brand.home.ingredientsTitle))}
       ${steps(ingredients.map((i) => ({ title: i.name, text: i.note, done: true })))}`,
    )}
    ${helpLine()}`

  const text = `Welcome to ${brand.name}${first ? `, ${first}` : ''}!
Your account is ready. Check out faster, save addresses, keep a wishlist and follow every order.

Start shopping: ${siteURL('/shop')}
${textFooter()}`

  return {
    subject,
    html: layout({
      preview,
      body,
      footnote: `You are receiving this because an account was created at ${esc(brand.name)} with this email.`,
    }),
    text,
  }
}

export const resetPasswordEmail = ({
  url,
  name,
}: {
  url: string
  name?: string | null
}): RenderedEmail => {
  const first = firstName(name)
  const subject = `Reset your ${brand.name} password`
  const preview = 'Use the link inside to choose a new password. It expires in 1 hour.'

  const body = `
    ${eyebrow('Password reset')}
    ${heading('Choose a new *password*.')}
    ${paragraph(`${first ? `Hi ${esc(first)}, w` : 'W'}e received a request to reset the password for your ${esc(brand.name)} account. Click the button below to choose a new one.`)}
    ${button(url, 'Reset password')}
    ${spacer(8)}
    ${paragraph(`This link expires in 1 hour and can only be used once. If the button does not work, copy this address into your browser:<br />${link(url, url)}`, { muted: true, small: true })}
    ${callout({
      title: 'Did not ask for this?',
      body: 'You can safely ignore this email. Your password stays the same until you create a new one.',
    })}
    ${helpLine()}`

  const text = `Reset your ${brand.name} password

We received a request to reset your password. Open this link to choose a new one (expires in 1 hour):
${url}

If you did not ask for this, ignore this email.
${textFooter()}`

  return { subject, html: layout({ preview, body }), text }
}

export const orderAccessEmail = ({
  orderID,
  url,
}: {
  orderID: string | number
  url: string
}): RenderedEmail => {
  const subject = `Your link to view order #${orderID}`
  const preview = `Open order #${orderID} on ${brand.name}. No password needed.`

  const body = `
    ${eyebrow('Find my order')}
    ${heading(`Here is order *#${esc(orderID)}*.`)}
    ${paragraph('You asked for a link to view your order. Use the button below to see its items, status and delivery address. No password needed.')}
    ${button(url, 'View your order')}
    ${spacer(8)}
    ${paragraph(`If the button does not work, copy this address into your browser:<br />${link(url, url)}`, { muted: true, small: true })}
    ${paragraph('Keep this link private: anyone who has it can see the order details.', { muted: true, small: true })}
    ${divider(24)}
    ${helpLine(`Order #${orderID}`)}`

  const text = `View your order #${orderID}:
${url}

Keep this link private: anyone who has it can see the order details.
${textFooter()}`

  return { subject, html: layout({ preview, body }), text }
}

export const newsletterWelcomeEmail = (): RenderedEmail => {
  const subject = `You're on the list – welcome to ${brand.name}`
  const preview = plain(brand.newsletter.text)

  const body = `
    ${eyebrow(brand.newsletter.eyebrow)}
    ${heading(brand.newsletter.title)}
    ${paragraph(`Thank you for signing up. ${esc(brand.newsletter.text)}`)}
    ${button(siteURL('/shop'), 'Explore the range')}
    ${spacer(8)}
    ${paragraph(`Did not sign up? Reply to this email and we will remove you straight away.`, { muted: true, small: true })}`

  const text = `Thank you for signing up to ${brand.name}.
${brand.newsletter.text}

Explore the range: ${siteURL('/shop')}

Did not sign up? Reply to this email and we will remove you.
${textFooter()}`

  return {
    subject,
    html: layout({
      preview,
      body,
      footnote: 'You are receiving this because this email was entered in our newsletter form.',
    }),
    text,
  }
}
