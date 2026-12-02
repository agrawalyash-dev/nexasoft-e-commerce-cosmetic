import { brand } from '@/brand'
import { formatPrice } from '@/lib/formatPrice'
import { getServerSideURL } from '@/utilities/getURL'

import { theme } from './theme'

const c = theme.colors
const f = theme.fonts

/** Escape text before putting it in HTML. Every dynamic value goes through this. */
export const esc = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

/** Turns `*word*` into italic, like the headings on the website. */
export const emphasis = (text: string): string =>
  esc(text).replace(/\*([^*]+)\*/g, '<em style="font-style:italic;color:' + c.gold + ';">$1</em>')

export const plain = (text: string) => text.replace(/\*([^*]+)\*/g, '$1')

export const siteURL = (path = '') => `${getServerSideURL().replace(/\/$/, '')}${path}`

export const absoluteURL = (url?: string | null): string | null => {
  if (!url) return null
  if (/^https?:\/\//i.test(url)) return url
  return siteURL(url.startsWith('/') ? url : `/${url}`)
}

export const money = (amount?: number | null) =>
  formatPrice(typeof amount === 'number' ? amount : 0)

export const eyebrow = (text: string) =>
  `<p style="margin:0 0 12px;font-family:${f.sans};font-size:11px;line-height:16px;font-weight:600;letter-spacing:3px;text-transform:uppercase;color:${c.gold};">${esc(text)}</p>`

export const heading = (text: string) =>
  `<h1 style="margin:0 0 16px;font-family:${f.display};font-size:38px;line-height:44px;font-weight:400;color:${c.cocoa};">${emphasis(text)}</h1>`

export const subheading = (text: string) =>
  `<h2 style="margin:0 0 14px;font-family:${f.display};font-size:24px;line-height:30px;font-weight:400;color:${c.cocoa};">${emphasis(text)}</h2>`

export const paragraph = (html: string, opts: { muted?: boolean; small?: boolean } = {}) =>
  `<p style="margin:0 0 16px;font-family:${f.sans};font-size:${opts.small ? 13 : 15}px;line-height:${opts.small ? 20 : 25}px;color:${opts.muted ? c.taupe : c.text};">${html}</p>`

export const link = (href: string, label: string) =>
  `<a href="${esc(href)}" style="color:${c.gold};text-decoration:underline;">${esc(label)}</a>`

/** Primary button. Bulletproof table button that renders in Outlook too. */
export const button = (href: string, label: string, variant: 'dark' | 'outline' = 'dark') => {
  const bg = variant === 'dark' ? c.cocoa : c.card
  const color = variant === 'dark' ? c.ivory : c.cocoa
  const border = variant === 'dark' ? c.cocoa : c.cocoa
  return `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 8px;">
  <tr>
    <td align="center" bgcolor="${bg}" style="border-radius:6px;">
      <a href="${esc(href)}" target="_blank" style="display:inline-block;padding:14px 30px;font-family:${f.sans};font-size:14px;line-height:18px;font-weight:600;letter-spacing:.4px;color:${color};text-decoration:none;border-radius:6px;background:${bg};border:1px solid ${border};">${esc(label)}</a>
    </td>
  </tr>
</table>`
}

export const spacer = (height = 24) =>
  `<div style="height:${height}px;line-height:${height}px;font-size:1px;">&nbsp;</div>`

export const divider = (margin = 24) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:${margin}px 0;"><tr><td style="border-top:1px solid ${c.line};font-size:1px;line-height:1px;">&nbsp;</td></tr></table>`

/** Soft panel used for callouts such as "Pay on delivery". */
export const callout = ({
  title,
  body,
  tone = 'petal',
}: {
  title: string
  body: string
  tone?: 'petal' | 'success' | 'warning' | 'error'
}) => {
  const tones = {
    petal: { bg: c.ivory, border: c.goldMid, title: c.cocoa },
    success: { bg: '#eef4ec', border: c.leaf, title: c.leaf },
    warning: { bg: '#faf1df', border: c.goldMid, title: c.warningText },
    error: { bg: '#f8e7e3', border: '#a63d32', title: c.errorText },
  }[tone]
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;">
  <tr>
    <td style="background:${tones.bg};border-left:3px solid ${tones.border};border-radius:0 6px 6px 0;padding:18px 20px;">
      <p style="margin:0 0 6px;font-family:${f.display};font-size:20px;line-height:26px;color:${tones.title};">${esc(title)}</p>
      <p style="margin:0;font-family:${f.sans};font-size:14px;line-height:22px;color:${c.text};">${body}</p>
    </td>
  </tr>
</table>`
}

/** Row of small facts: order number, date, payment… */
export const factRow = (facts: { label: string; value: string }[]) => {
  const width = Math.floor(100 / facts.length)
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;border:1px solid ${c.line};border-radius:${theme.radius};background:${c.ivory};">
  <tr>
    ${facts
      .map(
        (fact, i) => `
    <td class="stack" width="${width}%" valign="top" style="padding:16px 18px;${i > 0 ? `border-left:1px solid ${c.line};` : ''}">
      <p style="margin:0 0 4px;font-family:${f.sans};font-size:10px;line-height:14px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${c.taupe};">${esc(fact.label)}</p>
      <p style="margin:0;font-family:${f.sans};font-size:14px;line-height:20px;font-weight:600;color:${c.cocoa};">${esc(fact.value)}</p>
    </td>`,
      )
      .join('')}
  </tr>
</table>`
}

export type EmailLineItem = {
  title: string
  options?: string | null
  quantity: number
  /** Price of one unit, in paise */
  unitPrice?: number | null
  imageURL?: string | null
  productURL?: string | null
}

export const lineItems = (items: EmailLineItem[]) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  ${items
    .map(
      (item, i) => `
  <tr>
    <td width="72" valign="top" style="padding:${i === 0 ? 0 : 16}px 16px 16px 0;${i < items.length - 1 ? `border-bottom:1px solid ${c.line};` : ''}">
      ${
        item.imageURL
          ? `<img src="${esc(item.imageURL)}" width="64" height="80" alt="${esc(item.title)}" style="display:block;width:64px;height:80px;object-fit:cover;border-radius:4px;background:${c.petal};border:0;" />`
          : `<div style="width:64px;height:80px;border-radius:4px;background:${c.petal};"></div>`
      }
    </td>
    <td valign="top" style="padding:${i === 0 ? 0 : 16}px 0 16px;${i < items.length - 1 ? `border-bottom:1px solid ${c.line};` : ''}">
      <p style="margin:0 0 4px;font-family:${f.display};font-size:19px;line-height:24px;color:${c.cocoa};">${
        item.productURL
          ? `<a href="${esc(item.productURL)}" style="color:${c.cocoa};text-decoration:none;">${esc(item.title)}</a>`
          : esc(item.title)
      }</p>
      ${item.options ? `<p style="margin:0 0 4px;font-family:${f.sans};font-size:13px;line-height:18px;color:${c.taupe};">${esc(item.options)}</p>` : ''}
      <p style="margin:0;font-family:${f.sans};font-size:13px;line-height:18px;color:${c.taupe};">Qty ${esc(item.quantity)}${
        typeof item.unitPrice === 'number' && item.quantity > 1
          ? ` &middot; ${money(item.unitPrice)} each`
          : ''
      }</p>
    </td>
    <td valign="top" align="right" style="padding:${i === 0 ? 0 : 16}px 0 16px 12px;white-space:nowrap;${i < items.length - 1 ? `border-bottom:1px solid ${c.line};` : ''}">
      ${
        typeof item.unitPrice === 'number'
          ? `<p style="margin:0;font-family:${f.sans};font-size:15px;line-height:24px;font-weight:600;color:${c.cocoa};">${money(item.unitPrice * item.quantity)}</p>`
          : ''
      }
    </td>
  </tr>`,
    )
    .join('')}
</table>`

export const totals = (rows: { label: string; value: string; strong?: boolean }[]) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;border-top:1px solid ${c.line};">
  ${rows
    .map(
      (row) => `
  <tr>
    <td style="padding:${row.strong ? '16px 0 0' : '12px 0 0'};font-family:${f.sans};font-size:${row.strong ? 15 : 14}px;line-height:22px;${row.strong ? `font-weight:600;color:${c.cocoa};` : `color:${c.taupe};`}">${esc(row.label)}</td>
    <td align="right" style="padding:${row.strong ? '16px 0 0' : '12px 0 0'};${
      row.strong
        ? `font-family:${f.display};font-size:30px;line-height:32px;color:${c.cocoa};`
        : `font-family:${f.sans};font-size:14px;line-height:22px;color:${c.text};`
    }">${esc(row.value)}</td>
  </tr>`,
    )
    .join('')}
</table>`

export type EmailAddress = {
  firstName?: string | null
  lastName?: string | null
  company?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
  city?: string | null
  state?: string | null
  postalCode?: string | null
  country?: string | null
  phone?: string | null
}

export const addressLines = (a?: EmailAddress | null): string[] => {
  if (!a) return []
  const name = [a.firstName, a.lastName].filter(Boolean).join(' ')
  const cityLine =
    [a.city, a.state].filter(Boolean).join(', ') + (a.postalCode ? ` ${a.postalCode}` : '')
  return [
    name,
    a.company,
    a.addressLine1,
    a.addressLine2,
    cityLine.trim(),
    a.country,
    a.phone ? `Phone: ${a.phone}` : '',
  ]
    .map((l) => (l || '').trim())
    .filter(Boolean)
}

export const addressBlock = (title: string, a?: EmailAddress | null) => {
  const lines = addressLines(a)
  if (!lines.length) return ''
  return `
<p style="margin:0 0 8px;font-family:${f.sans};font-size:10px;line-height:14px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${c.taupe};">${esc(title)}</p>
<p style="margin:0;font-family:${f.sans};font-size:14px;line-height:22px;color:${c.text};">${lines.map(esc).join('<br />')}</p>`
}

/** Numbered "what happens next" steps. */
export const steps = (items: { title: string; text: string; done?: boolean }[]) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  ${items
    .map(
      (s, i) => `
  <tr>
    <td width="40" valign="top" style="padding:0 14px 18px 0;">
      <div style="width:28px;height:28px;border-radius:14px;${
        s.done
          ? `background:${c.cocoa};color:${c.ivory};`
          : `border:1px solid ${c.goldMid};color:${c.cocoa};`
      }font-family:${f.sans};font-size:13px;line-height:${s.done ? 28 : 26}px;text-align:center;font-weight:600;">${s.done ? '&#10003;' : i + 1}</div>
    </td>
    <td valign="top" style="padding:3px 0 18px;">
      <p style="margin:0 0 2px;font-family:${f.sans};font-size:14px;line-height:20px;font-weight:600;color:${c.cocoa};">${esc(s.title)}</p>
      <p style="margin:0;font-family:${f.sans};font-size:13px;line-height:20px;color:${c.taupe};">${esc(s.text)}</p>
    </td>
  </tr>`,
    )
    .join('')}
</table>`

/** Card wrapper for a section inside the email body. */
export const card = (inner: string) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;">
  <tr>
    <td style="border:1px solid ${c.line};border-radius:${theme.radius};padding:22px 22px;background:${c.card};">${inner}</td>
  </tr>
</table>`

export const helpLine = (subject?: string) => {
  const mail = `mailto:${brand.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`
  return paragraph(
    `Questions? Just reply to this email or write to ${link(mail, brand.email)}${
      brand.phone ? `, or call us on ${esc(brand.phone)}` : ''
    }${brand.supportHours ? ` (${esc(brand.supportHours)})` : ''}.`,
    { muted: true, small: true },
  )
}
