'use client'

import type { Header } from 'src/payload-types'

import { brand } from '@/brand'
import { Wordmark } from '@/components/brand/Wordmark'
import { Cart } from '@/components/Cart'
import { OpenCartButton } from '@/components/Cart/OpenCart'
import { CMSLink } from '@/components/Link'
import { useAuth } from '@/providers/Auth'
import { useWishlist } from '@/providers/Wishlist'
import { cn } from '@/utilities/cn'
import { Heart, UserRound } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import React, { Suspense, useEffect, useState } from 'react'

import { HeaderSearch } from './HeaderSearch'
import { MobileMenu } from './MobileMenu'

type Props = {
  header: Header
}

const iconButton =
  'relative flex size-11 items-center justify-center rounded-full text-cocoa transition-colors hover:bg-sand'

const navClass =
  'navLink text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-cocoa/80 transition-colors hover:text-cocoa [&.active]:text-cocoa'

/** Used until nav links are added in Admin → Header */
const DEFAULT_NAV = [
  { href: '/shop', label: 'Shop' },
  { href: '/categories', label: 'Categories' },
  { href: '/shop?sort=-createdAt', label: 'New in' },
  { href: '/contact', label: 'Contact' },
]

function NavLinks({ menu }: { menu: NonNullable<Header['navItems']> }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const current = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`

  return (
    <ul className="hidden items-center gap-7 lg:flex xl:gap-8">
      {menu.length
        ? menu.map((item) => {
            const url = item.link.url
            return (
              <li key={item.id}>
                <CMSLink
                  {...item.link}
                  appearance="nav"
                  className={cn(navClass, { active: url ? current === url : false })}
                  size="clear"
                />
              </li>
            )
          })
        : DEFAULT_NAV.map((item) => (
            <li key={item.href}>
              <Link className={cn(navClass, current === item.href && 'active')} href={item.href}>
                {item.label}
              </Link>
            </li>
          ))}
    </ul>
  )
}

function WishlistLink() {
  const { count } = useWishlist()
  return (
    <Link
      aria-label={count ? `Wishlist, ${count} saved` : 'Wishlist'}
      className={cn(iconButton, 'hidden sm:flex')}
      href="/wishlist"
      title="Wishlist"
    >
      <Heart className="size-[1.3rem]" strokeWidth={1.5} />
      {count ? (
        <span className="tabular absolute right-1 top-1 flex min-w-[1.125rem] items-center justify-center rounded-full bg-gold px-1 text-[0.6875rem] font-semibold leading-[1.125rem] text-white">
          {count}
        </span>
      ) : null}
    </Link>
  )
}

/** Store promises (and an optional announcement) scrolling slowly across the top */
function AnnouncementBar() {
  const messages = [brand.announcement, ...brand.promises.map((p) => p.title)].filter(
    (message): message is string => Boolean(message),
  )
  if (!messages.length) return null

  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {[...messages, ...messages].map((message, i) => (
        <li className="flex items-center whitespace-nowrap" key={i}>
          <span className="px-8">{message}</span>
          <span aria-hidden className="text-rose-light">
            ✦
          </span>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="overflow-hidden bg-cocoa py-2.5 text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-ivory/90">
      <p className="sr-only">{messages.join('. ')}</p>
      <div aria-hidden className="flex w-max animate-marquee motion-reduce:animate-none">
        {row()}
        {row(true)}
      </div>
    </div>
  )
}

export function HeaderClient({ header }: Props) {
  const menu = header.navItems || []
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-30">
        <div
          className={cn(
            'border-b bg-ivory/95 backdrop-blur transition-[border-color,box-shadow] supports-[backdrop-filter]:bg-ivory/85',
            scrolled
              ? 'border-line shadow-[0_6px_24px_-18px_rgba(75,27,63,0.45)]'
              : 'border-transparent',
          )}
        >
          <nav
            aria-label="Main"
            className="container grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-20"
          >
            <div className="flex items-center gap-1">
              <div className="-ml-2 lg:hidden">
                <Suspense fallback={<div className="size-11" />}>
                  <MobileMenu menu={menu} />
                </Suspense>
              </div>
              <Suspense fallback={null}>
                <NavLinks menu={menu} />
              </Suspense>
            </div>

            <Link aria-label={`${brand.name} home`} className="text-cocoa" href="/">
              <Wordmark className="text-[0.8125rem] md:hidden" gradientId="logo-header-sm" />
              <Wordmark
                className="hidden text-[1rem] md:inline-flex"
                gradientId="logo-header"
                showTagline
              />
            </Link>

            <div className="-mr-2 flex items-center justify-end gap-0.5">
              <Suspense fallback={<div className="size-11" />}>
                <HeaderSearch className={iconButton} />
              </Suspense>
              <Link
                aria-label={user ? 'Your account' : 'Sign in'}
                className="hidden h-11 items-center gap-2 rounded-full px-3 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-cocoa transition-colors hover:bg-sand sm:flex"
                href={user ? '/account' : '/login'}
              >
                <UserRound className="size-[1.25rem]" strokeWidth={1.5} />
                <span className="hidden xl:inline">{user ? 'Account' : 'Sign in'}</span>
              </Link>
              <WishlistLink />
              <Suspense fallback={<OpenCartButton />}>
                <Cart />
              </Suspense>
            </div>
          </nav>
        </div>
      </header>
    </>
  )
}
