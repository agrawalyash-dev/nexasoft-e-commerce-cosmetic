/**
 * Renders every email template with sample data into ./email-previews/*.html
 * Run: npx tsx scripts/render-email-previews.ts
 */
import fs from 'fs'
import path from 'path'

import {
  newOrderAdminEmail,
  newsletterWelcomeEmail,
  orderAccessEmail,
  orderCancelledEmail,
  orderDeliveredEmail,
  type OrderEmailData,
  orderPlacedEmail,
  orderRefundedEmail,
  orderShippedEmail,
  resetPasswordEmail,
  welcomeEmail,
} from '../src/email/templates'

const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

const order: OrderEmailData = {
  id: 1042,
  createdAt: new Date().toISOString(),
  status: 'processing',
  amount: 128700,
  customerEmail: 'priya@example.com',
  customerName: 'Priya Sharma',
  customerPhone: '+91 98765 43210',
  isGuest: true,
  items: [
    {
      title: 'Kesar Glow Serum',
      options: '30 ml',
      quantity: 1,
      unitPrice: 79900,
      imageURL: `${base}/demo/kesar-glow-serum-1.jpg`,
      productURL: `${base}/products/kesar-glow-serum`,
    },
    {
      title: 'Sandalwood Body Oil',
      options: null,
      quantity: 2,
      unitPrice: 24400,
      imageURL: `${base}/demo/sandalwood-body-oil.jpg`,
      productURL: `${base}/products/sandalwood-body-oil`,
    },
  ],
  shippingAddress: {
    firstName: 'Priya',
    lastName: 'Sharma',
    addressLine1: '12, Lotus Apartments, MG Road',
    addressLine2: 'Near City Mall',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '411001',
    country: 'IN',
    phone: '+91 98765 43210',
  },
  orderURL: `${base}/orders/1042?email=priya%40example.com&accessToken=abc`,
  paymentLabel: 'Cash on delivery',
  courier: 'Delhivery',
  trackingNumber: 'DLV123456789IN',
  trackingURL: 'https://www.delhivery.com/track/package/DLV123456789IN',
  cancellationReason: 'Requested by customer.',
}

const out = path.resolve(process.cwd(), 'email-previews')
fs.mkdirSync(out, { recursive: true })

const all = {
  '01-order-placed': orderPlacedEmail(order),
  '02-new-order-store': newOrderAdminEmail({
    ...order,
    adminURL: `${base}/admin/collections/orders/1042`,
  }),
  '03-order-shipped': orderShippedEmail({ ...order, status: 'shipped' }),
  '04-order-delivered': orderDeliveredEmail({ ...order, status: 'completed' }),
  '05-order-cancelled': orderCancelledEmail({ ...order, status: 'cancelled' }),
  '06-order-refunded': orderRefundedEmail({ ...order, status: 'refunded' }),
  '07-welcome': welcomeEmail({ name: 'Priya Sharma' }),
  '08-reset-password': resetPasswordEmail({
    url: `${base}/reset-password?token=abc123`,
    name: 'Priya',
  }),
  '09-order-access': orderAccessEmail({ orderID: 1042, url: order.orderURL }),
  '10-newsletter-welcome': newsletterWelcomeEmail(),
}

for (const [name, email] of Object.entries(all)) {
  fs.writeFileSync(path.join(out, `${name}.html`), email.html)
  fs.writeFileSync(path.join(out, `${name}.txt`), `Subject: ${email.subject}\n\n${email.text}`)
  console.log(`${name}: ${email.subject}`)
}
