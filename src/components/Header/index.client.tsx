'use client'

import type { Header } from 'src/payload-types'

import { brand } from '@/brand'
import { Wordmark } from '@/components/brand/Wordmark'
import { Cart } from '@/components/Cart'
import { OpenCartButton } from '@/components/Cart/OpenCart'
import { CMSLink } from '@/components/Link'
import { useAuth } from '@/providers/Auth'
import { cn } from '@/utilities/cn'
import { UserRound } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import React, { Suspense } from 'react'

import { HeaderSearch } from './HeaderSearch'
import { MobileMenu } from './MobileMenu'

type Props = {
  header: Header
}

const iconButton =
  'flex size-11 items-center justify-center rounded-full text-cocoa transition-colors hover:bg-petal'

function NavLinks({ menu }: { menu: NonNullable<Header['navItems']> }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const current = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`

  return (
    <ul className="hidden items-center gap-7 lg:flex">
      {menu.map((item) => {
        const url = item.link.url
        const isActive = url ? current === url : false

        return (
          <li key={item.id}>
            <CMSLink
              {...item.link}
              appearance="nav"
              className={cn('navLink text-[0.9375rem]', { active: isActive })}
              size="clear"
            />
          </li>
        )
      })}
    </ul>
  )
}

export function HeaderClient({ header }: Props) {
  const menu = header.navItems || []
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-30">
      {brand.announcement ? (
        <div className="bg-cocoa px-4 py-2 text-center text-[0.8125rem] text-ivory/90">
          {brand.announcement}
        </div>
      ) : null}

      <div className="border-b border-line bg-ivory/95 backdrop-blur supports-[backdrop-filter]:bg-ivory/85">
        <nav
          aria-label="Main"
          className="container grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-[4.5rem]"
        >
          <div className="flex items-center gap-1">
            <div className="lg:hidden">
              <Suspense fallback={<div className="size-11" />}>
                <MobileMenu menu={menu} />
              </Suspense>
            </div>
            {menu.length ? (
              <Suspense fallback={null}>
                <NavLinks menu={menu} />
              </Suspense>
            ) : null}
          </div>

          <Link aria-label={`${brand.name} home`} className="text-cocoa" href="/">
            <Wordmark className="text-[1rem] md:text-[1.125rem]" />
          </Link>

          <div className="flex items-center justify-end gap-0.5 md:gap-1">
            <Suspense fallback={<div className="size-11" />}>
              <HeaderSearch className={iconButton} />
            </Suspense>
            <Link
              aria-label={user ? 'Your account' : 'Log in'}
              className={cn(iconButton, 'hidden sm:flex')}
              href={user ? '/account' : '/login'}
              title={user ? 'Your account' : 'Log in'}
            >
              <UserRound className="size-[1.3rem]" strokeWidth={1.5} />
            </Link>
            <Suspense fallback={<OpenCartButton />}>
              <Cart />
            </Suspense>
          </div>
        </nav>
      </div>
    </header>
  )
}
