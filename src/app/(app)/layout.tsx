import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { NavigationProgress } from '@/components/NavigationProgress'
import { Providers } from '@/providers'
import { brand } from '@/brand'
import { getServerSideURL } from '@/utilities/getURL'
import React, { Suspense } from 'react'

import '@fontsource-variable/manrope/index.css'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL() || 'http://localhost:3000'),
  title: {
    default: `${brand.name} | ${brand.tagline}`,
    template: `%s | ${brand.name}`,
  },
  description: brand.tagline,
  robots: { follow: true, index: true },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', sizes: '48x48', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html data-theme="light" lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          <a
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-cocoa focus:px-5 focus:py-3 focus:text-ivory"
            href="#main"
          >
            Skip to content
          </a>
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          <AdminBar />
          <LivePreviewListener />

          <Header />
          <main className="flex-1" id="main">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
