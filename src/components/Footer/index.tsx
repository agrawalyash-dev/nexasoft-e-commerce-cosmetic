import type { Footer as FooterType } from '@/payload-types'

import { brand } from '@/brand'
import { Wordmark } from '@/components/brand/Wordmark'
import { CMSLink } from '@/components/Link'
import { getCachedGlobal } from '@/utilities/getGlobals'
import configPromise from '@payload-config'
import { promiseIcons } from '@/components/product/promiseIcons'
import { Facebook, Instagram, Leaf, Mail, Phone, Youtube } from 'lucide-react'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

const socialLinks = [
  { href: brand.social.instagram, label: 'Instagram', Icon: Instagram },
  { href: brand.social.youtube, label: 'YouTube', Icon: Youtube },
  { href: brand.social.facebook, label: 'Facebook', Icon: Facebook },
].filter((item) => Boolean(item.href))

const linkClass = 'text-ivory/70 transition-colors hover:text-ivory'

async function getCategories() {
  try {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'categories',
      depth: 0,
      limit: 8,
      pagination: false,
      select: { slug: true, title: true },
      sort: 'title',
    })
    return result.docs
  } catch {
    return []
  }
}

const promiseCols: Record<number, string> = {
  1: 'sm:grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
}

function Promises() {
  if (!brand.promises.length) return null
  const count = Math.min(brand.promises.length, 4)

  return (
    <section aria-label="Why shop with us" className="border-t border-line bg-card">
      <ul className={`container grid gap-6 py-10 md:py-12 ${promiseCols[count] || promiseCols[4]}`}>
        {brand.promises.map((promise) => {
          const Icon = promiseIcons[promise.icon] || Leaf
          return (
            <li className="flex items-center gap-4" key={promise.title}>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-petal text-rose-deep">
                <Icon className="size-5" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-cocoa">{promise.title}</p>
                <p className="mt-0.5 text-sm text-taupe">{promise.text}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export async function Footer() {
  const footer: FooterType = await getCachedGlobal('footer', 1)()
  const menu = footer.navItems || []
  const categories = await getCategories()
  const year = new Date().getFullYear()

  return (
    <>
      <Promises />
      <footer className="bg-cocoa text-ivory">
        <div className="container grid grid-cols-2 gap-x-6 gap-y-10 pb-12 pt-14 md:grid-cols-12 md:gap-8 md:pt-16">
          <div className="col-span-2 md:col-span-5">
            <Link aria-label={`${brand.name} home`} className="inline-flex" href="/">
              <Wordmark className="text-[1.5rem] md:text-[1.75rem]" />
            </Link>
            <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-ivory/70">
              {brand.about}
            </p>
            {socialLinks.length ? (
              <ul className="mt-8 flex gap-2">
                {socialLinks.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      aria-label={label}
                      className="flex size-11 items-center justify-center rounded-full border border-ivory/20 text-ivory/80 transition-colors hover:border-ivory hover:text-ivory"
                      href={href}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <Icon className="size-[1.1rem]" strokeWidth={1.5} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav aria-label="Shop" className="md:col-span-2">
            <h2 className="mb-4 text-sm font-semibold text-ivory">Shop</h2>
            <ul className="flex flex-col gap-2.5 text-[0.9375rem]">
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
            </ul>
          </nav>

          <nav aria-label="Help" className="md:col-span-2">
            <h2 className="mb-4 text-sm font-semibold text-ivory">Help</h2>
            <ul className="flex flex-col gap-2.5 text-[0.9375rem]">
              <li>
                <Link className={linkClass} href="/find-order">
                  Track an order
                </Link>
              </li>
              <li>
                <Link className={linkClass} href="/contact">
                  Contact us
                </Link>
              </li>
              <li>
                <Link className={linkClass} href="/account">
                  Your account
                </Link>
              </li>
              {menu
                .filter(
                  (item) => !['/find-order', '/contact', '/account'].includes(item.link.url || ''),
                )
                .map((item) => (
                  <li key={item.id}>
                    <CMSLink {...item.link} className={linkClass} />
                  </li>
                ))}
            </ul>
          </nav>

          <div className="col-span-2 md:col-span-3">
            <h2 className="mb-4 text-sm font-semibold text-ivory">Talk to us</h2>
            <ul className="flex flex-col gap-3 text-[0.9375rem]">
              <li>
                <a
                  className={`${linkClass} inline-flex items-center gap-3`}
                  href={`mailto:${brand.email}`}
                >
                  <Mail className="size-4" strokeWidth={1.5} />
                  {brand.email}
                </a>
              </li>
              {brand.phone ? (
                <li>
                  <a
                    className={`${linkClass} inline-flex items-center gap-3`}
                    href={`tel:${brand.phone.replace(/\s/g, '')}`}
                  >
                    <Phone className="size-4" strokeWidth={1.5} />
                    {brand.phone}
                  </a>
                </li>
              ) : null}
            </ul>
            {brand.supportHours ? (
              <p className="mt-4 text-sm text-ivory/50">{brand.supportHours}</p>
            ) : null}
          </div>
        </div>

        <div className="border-t border-ivory/10">
          <div className="container flex flex-col gap-2 py-6 text-sm text-ivory/50 md:flex-row md:justify-between">
            <p>
              © {year} {brand.name}. All rights reserved.
            </p>
            <p>{brand.tagline}</p>
          </div>
        </div>
      </footer>
    </>
  )
}
