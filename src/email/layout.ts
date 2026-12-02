import { brand } from '@/brand'

import { esc, siteURL } from './components'
import { theme } from './theme'

const c = theme.colors
const f = theme.fonts

type LayoutArgs = {
  /** Shown in the inbox list next to the subject */
  preview: string
  body: string
  /** Small line above the footer, e.g. why they got this email */
  footnote?: string
}

/**
 * Shared frame for every email: logo header, white card, dark plum-black
 * footer with the store promises, matching the website.
 */
export const layout = ({ preview, body, footnote }: LayoutArgs): string => {
  const social = [
    { href: brand.social.instagram, label: 'Instagram' },
    { href: brand.social.youtube, label: 'YouTube' },
    { href: brand.social.facebook, label: 'Facebook' },
  ].filter((s) => Boolean(s.href))

  const promises = brand.promises.slice(0, 3)

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light only" />
  <title>${esc(brand.name)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;600&display=swap" rel="stylesheet" />
  <style>
    body { margin:0; padding:0; width:100% !important; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
    table { border-collapse:collapse; mso-table-lspace:0; mso-table-rspace:0; }
    img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; }
    a { color:${c.gold}; }
    @media only screen and (max-width:620px) {
      .container { width:100% !important; }
      .px { padding-left:22px !important; padding-right:22px !important; }
      .stack { display:block !important; width:100% !important; border-left:0 !important; box-sizing:border-box; }
      .stack + .stack { border-top:1px solid ${c.line} !important; }
      h1 { font-size:32px !important; line-height:38px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:${c.page};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${esc(preview)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.page};">
    <tr>
      <td align="center" style="padding:32px 12px 40px;">
        <table role="presentation" class="container" width="${theme.width}" cellpadding="0" cellspacing="0" border="0" style="width:${theme.width}px;max-width:${theme.width}px;">

          <!-- Header -->
          <tr>
            <td align="center" style="background:${c.ivory};border-radius:${theme.radius} ${theme.radius} 0 0;padding:30px 24px 26px;border-bottom:1px solid ${c.line};">
              <a href="${esc(siteURL('/'))}" target="_blank" style="text-decoration:none;">
                <img src="${esc(siteURL('/logo.png'))}" width="180" height="48" alt="${esc(brand.name)}${brand.logoTagline ? ` · ${esc(brand.logoTagline)}` : ''}" style="display:block;width:180px;height:auto;margin:0 auto;font-family:${f.display};font-size:28px;letter-spacing:6px;color:${c.cocoa};" />
              </a>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td class="px" style="background:${c.card};padding:40px 44px 28px;">
              ${body}
            </td>
          </tr>

          <!-- Promises band -->
          ${
            promises.length
              ? `<tr>
            <td style="background:${c.ivory};border-top:1px solid ${c.line};padding:0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  ${promises
                    .map(
                      (
                        p,
                        i,
                      ) => `<td class="stack" width="${Math.floor(100 / promises.length)}%" align="center" valign="top" style="padding:18px 12px;${i > 0 ? `border-left:1px solid ${c.line};` : ''}">
                    <p style="margin:0 0 2px;font-family:${f.sans};font-size:12px;line-height:16px;font-weight:600;color:${c.cocoa};">${esc(p.title)}</p>
                    <p style="margin:0;font-family:${f.sans};font-size:11px;line-height:16px;color:${c.taupe};">${esc(p.text)}</p>
                  </td>`,
                    )
                    .join('')}
                </tr>
              </table>
            </td>
          </tr>`
              : ''
          }

          <!-- Footer -->
          <tr>
            <td align="center" style="background:${c.cocoa};border-radius:0 0 ${theme.radius} ${theme.radius};padding:34px 32px 30px;">
              <p style="margin:0;font-family:${f.display};font-size:26px;line-height:30px;letter-spacing:5px;text-transform:uppercase;color:${c.ivory};">${esc(brand.name)}</p>
              ${brand.logoTagline ? `<p style="margin:6px 0 0;font-family:${f.sans};font-size:10px;line-height:14px;font-weight:600;letter-spacing:4px;text-transform:uppercase;color:${c.goldLight};">${esc(brand.logoTagline)}</p>` : ''}
              <p style="margin:18px auto 0;max-width:420px;font-family:${f.sans};font-size:12px;line-height:20px;color:#b9b6ab;">${esc(brand.about)}</p>
              <p style="margin:18px 0 0;font-family:${f.sans};font-size:12px;line-height:20px;color:#b9b6ab;">
                <a href="mailto:${esc(brand.email)}" style="color:${c.goldLight};text-decoration:none;">${esc(brand.email)}</a>${
                  brand.phone
                    ? ` &nbsp;&middot;&nbsp; <span style="color:#b9b6ab;">${esc(brand.phone)}</span>`
                    : ''
                }
              </p>
              <p style="margin:14px 0 0;font-family:${f.sans};font-size:12px;line-height:20px;">
                <a href="${esc(siteURL('/shop'))}" style="color:${c.ivory};text-decoration:none;">Shop</a>
                &nbsp;&middot;&nbsp;
                <a href="${esc(siteURL('/account'))}" style="color:${c.ivory};text-decoration:none;">My account</a>
                &nbsp;&middot;&nbsp;
                <a href="${esc(siteURL('/contact'))}" style="color:${c.ivory};text-decoration:none;">Contact</a>${social
                  .map(
                    (s) =>
                      ` &nbsp;&middot;&nbsp; <a href="${esc(s.href)}" style="color:${c.ivory};text-decoration:none;">${esc(s.label)}</a>`,
                  )
                  .join('')}
              </p>
              ${footnote ? `<p style="margin:20px 0 0;font-family:${f.sans};font-size:11px;line-height:17px;color:#8d8a80;">${footnote}</p>` : ''}
              <p style="margin:${footnote ? 8 : 20}px 0 0;font-family:${f.sans};font-size:11px;line-height:17px;color:#8d8a80;">&copy; ${new Date().getFullYear()} ${esc(brand.name)}. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
