'use client'

import type { Header } from '@/payload-types'

import { brand } from '@/brand'
import { Wordmark } from '@/components/brand/Wordmark'
import { CMSLink } from '@/components/Link'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useAuth } from '@/providers/Auth'
import {
  Heart,
  LayoutGrid,
  LogOut,
  Mail,
  MapPin,
  MenuIcon,
  Package,
  PackageSearch,
  UserRound,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import { DEFAULT_NAV } from './defaultNav'

interface Props {
  menu: Header['navItems']
}

const rowLink =
  'flex items-center gap-3 py-3 text-[0.9375rem] text-cocoa transition-colors hover:text-rose-deep'

export function MobileMenu({ menu }: Props) {
  const { user } = useAuth()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    setIsOpen(false)
  }, [pathname, searchParams])

  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger
        aria-label="Open menu"
        className="flex size-11 items-center justify-center rounded-full text-cocoa transition-colors hover:bg-petal"
      >
        <MenuIcon className="size-[1.35rem]" strokeWidth={1.5} />
      </SheetTrigger>

      <SheetContent className="gap-0 px-6 pt-6" side="left">
        <SheetTitle className="mb-8">
          <Wordmark className="text-base" gradientId="logo-menu" />
        </SheetTitle>
        <SheetDescription className="sr-only">Store menu</SheetDescription>

        {menu?.length ? (
          <ul className="flex flex-col border-b border-line pb-6">
            {menu.map((item) => (
              <li key={item.id}>
                <CMSLink
                  {...item.link}
                  className="block py-2 font-display text-[2rem] leading-tight text-cocoa"
                />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="flex flex-col border-b border-line pb-6">
            {DEFAULT_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  className="block py-2 font-display text-[2rem] leading-tight text-cocoa"
                  href={item.href}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <ul className="flex flex-col border-b border-line py-4">
          <li>
            <Link className={rowLink} href="/categories">
              <LayoutGrid className="size-5 text-taupe" strokeWidth={1.5} />
              All categories
            </Link>
          </li>
          <li>
            <Link className={rowLink} href="/wishlist">
              <Heart className="size-5 text-taupe" strokeWidth={1.5} />
              Wishlist
            </Link>
          </li>
        </ul>

        <ul className="flex flex-col py-4">
          {user ? (
            <>
              <li>
                <Link className={rowLink} href="/account">
                  <UserRound className="size-5 text-taupe" strokeWidth={1.5} />
                  Your account
                </Link>
              </li>
              <li>
                <Link className={rowLink} href="/orders">
                  <Package className="size-5 text-taupe" strokeWidth={1.5} />
                  Orders
                </Link>
              </li>
              <li>
                <Link className={rowLink} href="/account/addresses">
                  <MapPin className="size-5 text-taupe" strokeWidth={1.5} />
                  Addresses
                </Link>
              </li>
              <li>
                <Link className={rowLink} href="/logout">
                  <LogOut className="size-5 text-taupe" strokeWidth={1.5} />
                  Log out
                </Link>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link className={rowLink} href="/login">
                  <UserRound className="size-5 text-taupe" strokeWidth={1.5} />
                  Log in or create an account
                </Link>
              </li>
              <li>
                <Link className={rowLink} href="/find-order">
                  <PackageSearch className="size-5 text-taupe" strokeWidth={1.5} />
                  Track an order
                </Link>
              </li>
            </>
          )}
        </ul>

        <Link className={rowLink} href="/contact">
          <Mail className="size-5 text-taupe" strokeWidth={1.5} />
          Contact us
        </Link>

        <p className="mt-auto pb-8 text-sm text-taupe">
          Questions? Write to{' '}
          <a className="text-cocoa underline underline-offset-4" href={`mailto:${brand.email}`}>
            {brand.email}
          </a>
        </p>
      </SheetContent>
    </Sheet>
  )
}
