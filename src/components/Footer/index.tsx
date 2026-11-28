import type { Footer as FooterType } from '@/payload-types'

import { brand } from '@/brand'
import { Wordmark } from '@/components/brand/Wordmark'
import { CMSLink } from '@/components/Link'
import { Newsletter } from '@/components/Newsletter'
import { promiseIcons } from '@/components/product/promiseIcons'
import { getCachedGlobal } from '@/utilities/getGlobals'
import configPromise from '@payload-config'
import { Facebook, Instagram, Leaf, Mail, Phone, Youtube } from 'lucide-react'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

const socialLinks = [
  { href: brand.social.instagram, label: 'Instagram', Icon: Instagram },
  { href: brand.social.youtube, label: 'YouTube', Icon: Youtube },
  { href: brand.social.facebook, label: 'Facebook', Icon: Facebook },
].filter((item) => Boolean(item.href))

const linkClass = 'text-ivory/65 transition-colors hover:text-ivory'
const headingClass = 'mb-5 font-display text-[1.5rem] leading-none text-ivory'

async function getCategories() {
  try {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'categories',
      depth: 0,
      limit: 6,
      pagination: false,
      select: { slug: true, title: true },
      sort: 'title',
    })
    return result.docs
  } catch {
    return []
  }
}

export async function Footer() {
  const footer: FooterType = await getCachedGlobal('footer', 1)()
  const menu = footer.navItems || []
  const categories = await getCategories()
  const year = new Date().getFullYear()

  return (
    <>
      <Newsletter />
      <footer className="bg-cocoa text-ivory">
        <div className="container grid grid-cols-2 gap-x-6 gap-y-12 pb-14 pt-16 md:grid-cols-12 md:gap-8 md:pt-20">
          <div className="col-span-2 md:col-span-4">
            <Link aria-label={`${brand.name} home`} className="inline-flex" href="/">
              <Wordmark
                className="text-[1.125rem]"
                gradientId="logo-footer"
                showTagline
                tone="light"
              />
            </Link>
            <p className="mt-6 max-w-sm text-[0.9375rem] leading-[1.8] text-ivory/65">
              {brand.about}
            </p>
            {socialLinks.length ? (
              <ul className="mt-7 flex gap-2">
                {socialLinks.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      aria-label={label}
                      className="flex size-10 items-center justify-center rounded-full border border-ivory/20 text-ivory/80 transition-colors hover:border-rose-light hover:text-rose-light"
                      href={href}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <Icon className="size-[1.05rem]" strokeWidth={1.5} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav aria-label="Explore" className="md:col-span-2">
            <h2 className={headingClass}>Explore</h2>
            <ul className="flex flex-col gap-3 text-[0.9375rem]">
              <li>
                <Link className={linkClass} href="/shop">
                  Shop all
                </Link>
              </li>
              {categories.map((category) => (
                <li key={category.id}>
                  <Link className={linkClass} href={`/shop?category=${category.slug}`}>
                    {category.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link className={linkClass} href="/wishlist">
                  Wishlist
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Customer care" className="md:col-span-3">
            <h2 className={headingClass}>Customer care</h2>
            <ul className="flex flex-col gap-3 text-[0.9375rem]">
              <li>
                <Link className={linkClass} href="/orders">
                  My orders
                </Link>
              </li>
              <li>
                <Link className={linkClass} href="/find-order">
                  Track an order
                </Link>
              </li>
              <li>
                <Link className={linkClass} href="/account">
                  My account
                </Link>
              </li>
              <li>
                <Link className={linkClass} href="/contact">
                  Contact us
                </Link>
              </li>
              {menu
                .filter(
                  (item) =>
                    !['/find-order', '/contact', '/account', '/orders'].includes(
                      item.link.url || '',
                    ),
                )
                .map((item) => (
                  <li key={item.id}>
                    <CMSLink {...item.link} className={linkClass} />
                  </li>
                ))}
            </ul>
          </nav>

          <div className="col-span-2 md:col-span-3">
            <h2 className={headingClass}>Get in touch</h2>
            <p className="text-[0.9375rem] text-ivory/65">
              Questions? We would love to hear from you.
            </p>
            <ul className="mt-4 flex flex-col gap-3 text-[0.9375rem]">
              <li>
                <a
                  className="inline-flex items-center gap-3 text-ivory transition-colors hover:text-rose-light"
                  href={`mailto:${brand.email}`}
                >
                  <Mail className="size-4 text-rose-light" strokeWidth={1.5} />
                  {brand.email}
                </a>
              </li>
              {brand.phone ? (
                <li>
                  <a
                    className="inline-flex items-center gap-3 text-ivory transition-colors hover:text-rose-light"
                    href={`tel:${brand.phone.replace(/\s/g, '')}`}
                  >
                    <Phone className="size-4 text-rose-light" strokeWidth={1.5} />
                    {brand.phone}
                  </a>
                </li>
              ) : null}
            </ul>
            {brand.supportHours ? (
              <p className="mt-4 text-sm text-ivory/45">{brand.supportHours}</p>
            ) : null}
          </div>
        </div>

        {brand.promises.length ? (
          <div className="border-t border-ivory/10">
            <ul className="container flex flex-wrap justify-center gap-x-10 gap-y-3 py-6 text-[0.8125rem] text-ivory/65 md:justify-between">
              {brand.promises.map((promise) => {
                const Icon = promiseIcons[promise.icon] || Leaf
                return (
                  <li className="inline-flex items-center gap-2.5" key={promise.title}>
                    <Icon className="size-4 text-rose-light" strokeWidth={1.5} />
                    {promise.title}
                  </li>
                )
              })}
            </ul>
          </div>
        ) : null}

        <div className="border-t border-ivory/10">
          <div className="container flex flex-col items-center gap-2 py-6 text-[0.6875rem] uppercase tracking-[0.16em] text-ivory/45 md:flex-row md:justify-between">
            <p>
              © {year} {brand.name}. All rights reserved.
            </p>
            <p className="normal-case tracking-normal">{brand.tagline}</p>
          </div>
        </div>
      </footer>
    </>
  )
}
