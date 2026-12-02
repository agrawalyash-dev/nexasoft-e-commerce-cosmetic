import { AuthProvider } from '@/providers/Auth'
import { EcommerceProvider } from '@payloadcms/plugin-ecommerce/client/react'
import { cashOnDeliveryAdapterClient } from '@/payments/cashOnDeliveryClient'
import React from 'react'
import { currenciesConfig } from '@/lib/currency'

import { HeaderThemeProvider } from './HeaderTheme'
import { ThemeProvider } from './Theme'
import { SonnerProvider } from '@/providers/Sonner'
import { CartDrawerProvider } from './CartDrawer'
import { CartGuard } from './CartGuard'
import { WishlistProvider } from './Wishlist'

export const Providers: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HeaderThemeProvider>
          <SonnerProvider />
          <EcommerceProvider
            currenciesConfig={currenciesConfig}
            enableVariants={true}
            api={{
              cartsFetchQuery: {
                depth: 2,
                // Needed by CartGuard to detect a cart that was already ordered.
                select: {
                  purchasedAt: true,
                },
                populate: {
                  products: {
                    slug: true,
                    title: true,
                    gallery: true,
                    inventory: true,
                  },
                  variants: {
                    title: true,
                    inventory: true,
                  },
                },
              },
            }}
            paymentMethods={[cashOnDeliveryAdapterClient()]}
          >
            <CartGuard />
            <CartDrawerProvider>
              <WishlistProvider>{children}</WishlistProvider>
            </CartDrawerProvider>
          </EcommerceProvider>
        </HeaderThemeProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
