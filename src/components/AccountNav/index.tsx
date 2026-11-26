'use client'

import { cn } from '@/utilities/cn'
import { LogOut, MapPin, Package, UserRound } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type Props = {
  className?: string
}

const items = [
  {
    href: '/account',
    label: 'Account details',
    Icon: UserRound,
    match: (p: string) => p === '/account',
  },
  {
    href: '/orders',
    label: 'Orders',
    Icon: Package,
    match: (p: string) => p.startsWith('/orders'),
  },
  {
    href: '/account/addresses',
    label: 'Addresses',
    Icon: MapPin,
    match: (p: string) => p.startsWith('/account/addresses'),
  },
]

export const AccountNav: React.FC<Props> = ({ className }) => {
  const pathname = usePathname()

  return (
    <nav aria-label="Account" className={className}>
      <ul className="flex flex-wrap gap-2 md:flex-col md:flex-nowrap md:gap-1">
        {items.map(({ href, label, Icon, match }) => {
          const active = match(pathname)
          return (
            <li className="shrink-0" key={href}>
              <Link
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors md:rounded-lg md:border-0 md:px-4 md:py-2.5 md:text-[0.9375rem]',
                  active
                    ? 'border-cocoa bg-cocoa text-ivory md:bg-petal md:text-cocoa'
                    : 'border-line bg-card text-cocoa hover:border-cocoa md:bg-transparent md:text-taupe md:hover:bg-petal/60 md:hover:text-cocoa',
                )}
                href={href}
              >
                <Icon className="size-4 md:size-[1.1rem]" strokeWidth={1.75} />
                {label}
              </Link>
            </li>
          )
        })}
        <li className="shrink-0 md:mt-4 md:border-t md:border-line md:pt-4">
          <Link
            className="flex items-center gap-2.5 rounded-full border border-line bg-card px-4 py-2 text-sm font-medium text-cocoa transition-colors hover:border-cocoa md:rounded-lg md:border-0 md:bg-transparent md:px-4 md:py-2.5 md:text-[0.9375rem] md:text-taupe md:hover:bg-petal/60 md:hover:text-cocoa"
            href="/logout"
          >
            <LogOut className="size-4 md:size-[1.1rem]" strokeWidth={1.75} />
            Log out
          </Link>
        </li>
      </ul>
    </nav>
  )
}
