'use client'

import type { Product, VariantOption } from '@/payload-types'
import type { DefaultDocumentIDType } from 'payload'

import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useCartDrawer } from '@/providers/CartDrawer'
import { cn } from '@/utilities/cn'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Loader2, Lock, ShoppingBag } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useMemo, useState } from 'react'

import type { CartItem } from './index'
import { DeleteItemButton } from './DeleteItemButton'
import { QuantityStepper } from './EditItemQuantityButton'
import { OpenCartButton } from './OpenCart'

function BagLine({ item }: { item: CartItem }) {
  const [removing, setRemoving] = useState(false)
  const product = item.product
  const variant = item.variant

  if (typeof product !== 'object' || !product || !product.slug) return null

  const metaImage =
    product.meta?.image && typeof product.meta?.image === 'object' ? product.meta.image : undefined
  const firstGalleryImage =
    typeof product.gallery?.[0]?.image === 'object' ? product.gallery?.[0]?.image : undefined

  let image = firstGalleryImage || metaImage
  let price = product.priceInINR
  const isVariant = Boolean(variant) && typeof variant === 'object'

  if (isVariant) {
    price = variant?.priceInINR

    const imageVariant = product.gallery?.find(
      (galleryItem: NonNullable<Product['gallery']>[number]) => {
        if (!galleryItem.variantOption) return false
        const variantOptionID =
          typeof galleryItem.variantOption === 'object'
            ? galleryItem.variantOption.id
            : galleryItem.variantOption

        return variant?.options?.some((option: VariantOption | DefaultDocumentIDType) =>
          typeof option === 'object' ? option.id === variantOptionID : option === variantOptionID,
        )
      },
    )

    if (imageVariant && typeof imageVariant.image === 'object') image = imageVariant.image
  }

  const optionLabel =
    isVariant && variant
      ? variant.options
          ?.map((option: VariantOption | DefaultDocumentIDType) =>
            typeof option === 'object' ? option.label : null,
          )
          .filter(Boolean)
          .join(', ')
      : null

  const href = `/products/${product.slug}`

  return (
    <li
      aria-busy={removing || undefined}
      className={cn(
        'flex gap-4 py-5 transition-opacity',
        removing && 'pointer-events-none opacity-40',
      )}
    >
      <Link
        className="relative h-24 w-[4.75rem] shrink-0 overflow-hidden rounded-md bg-petal"
        href={href}
      >
        {image?.url && (
          <Image
            alt={image?.alt || product?.title || ''}
            className="object-cover"
            fill
            sizes="80px"
            src={image.url}
          />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 pt-0.5">
            <Link className="line-clamp-2 font-semibold leading-snug hover:underline" href={href}>
              {product?.title}
            </Link>
            {optionLabel ? <p className="mt-0.5 text-sm text-taupe">{optionLabel}</p> : null}
          </div>
          <DeleteItemButton item={item} onPendingChange={setRemoving} />
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <QuantityStepper item={item} />
          {typeof price === 'number' && (
            <Price amount={price * (item.quantity || 1)} className="font-semibold" />
          )}
        </div>
      </div>
      {removing ? <span className="sr-only">Removing</span> : null}
    </li>
  )
}

export function CartModal() {
  const { cart, isLoading } = useCart()
  const { isOpen, setOpen } = useCartDrawer()
  const pathname = usePathname()

  useEffect(() => {
    setOpen(false)
  }, [pathname, setOpen])

  const totalQuantity = useMemo(() => {
    if (!cart || !cart.items || !cart.items.length) return undefined
    return cart.items.reduce((quantity, item) => (item.quantity || 0) + quantity, 0)
  }, [cart])

  const isEmpty = !cart || !cart.items || cart.items.length === 0

  return (
    <Sheet onOpenChange={setOpen} open={isOpen}>
      <SheetTrigger asChild>
        <OpenCartButton quantity={totalQuantity} />
      </SheetTrigger>

      <SheetContent className="gap-0">
        <SheetHeader className="flex-row items-center gap-2 border-b border-line px-6 pb-4 pt-5">
          <SheetTitle>Your bag</SheetTitle>
          {totalQuantity ? (
            <span className="tabular flex h-6 min-w-6 items-center justify-center rounded-full bg-petal px-2 text-xs font-semibold text-cocoa">
              {totalQuantity}
            </span>
          ) : null}
          {isLoading ? (
            <Loader2 aria-label="Updating bag" className="size-4 animate-spin text-taupe" />
          ) : null}
          <SheetDescription className="sr-only">Items in your bag</SheetDescription>
        </SheetHeader>

        {isEmpty ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
            <span className="mb-2 flex size-16 items-center justify-center rounded-full bg-petal">
              <ShoppingBag className="size-7 text-rose-deep" strokeWidth={1.5} />
            </span>
            <p className="text-lg font-semibold">Your bag is empty</p>
            <p className="max-w-[16rem] text-sm text-taupe">
              Add a few favourites and they will wait for you here.
            </p>
            <Button asChild className="mt-3">
              <Link href="/shop">Start shopping</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {cart?.items?.map((item, i) => (
                <BagLine item={item} key={item.id || i} />
              ))}
            </ul>

            <div className="border-t border-line bg-card px-6 pb-6 pt-5">
              {typeof cart?.subtotal === 'number' && (
                <div className="flex items-center justify-between">
                  <p className="font-medium">Subtotal</p>
                  <Price amount={cart.subtotal} className="text-xl font-bold" />
                </div>
              )}
              <p className="mb-5 mt-1 text-sm text-taupe">Shipping is calculated at checkout.</p>

              <Button asChild className="w-full" size="lg">
                <Link href="/checkout">
                  <Lock className="size-4" strokeWidth={2} />
                  Checkout
                </Link>
              </Button>
              <Button
                className="mt-2 w-full"
                onClick={() => setOpen(false)}
                type="button"
                variant="ghost"
              >
                Continue shopping
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
