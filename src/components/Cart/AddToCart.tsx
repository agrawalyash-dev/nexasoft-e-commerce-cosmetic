'use client'

import { Button } from '@/components/ui/button'
import type { Product, Variant } from '@/payload-types'

import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { useCartDrawer } from '@/providers/CartDrawer'
import { Check, ShoppingBag } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import React, { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
type Props = {
  product: Product
}

export function AddToCart({ product }: Props) {
  const { addItem, cart, isLoading } = useCart()
  const searchParams = useSearchParams()

  const variants = product.variants?.docs || []

  const selectedVariant = useMemo<Variant | undefined>(() => {
    if (product.enableVariants && variants.length) {
      const variantId = searchParams.get('variant')

      const validVariant = variants.find((variant) => {
        if (typeof variant === 'object') {
          return String(variant.id) === variantId
        }
        return String(variant) === variantId
      })

      if (validVariant && typeof validVariant === 'object') {
        return validVariant
      }
    }

    return undefined
  }, [product.enableVariants, searchParams, variants])

  const [adding, setAdding] = useState(false)
  const [justAdded, setJustAdded] = useState(false)
  const { openCart } = useCartDrawer()

  const addToCart = useCallback(
    async (e: React.FormEvent<HTMLButtonElement>) => {
      e.preventDefault()
      if (adding) return
      setAdding(true)
      try {
        await addItem({
          product: product.id,
          variant: selectedVariant?.id ?? undefined,
        })
        setJustAdded(true)
        setTimeout(() => setJustAdded(false), 2000)
        openCart()
      } catch {
        toast.error('Could not add this to your bag. Please try again.')
      } finally {
        setAdding(false)
      }
    },
    [adding, addItem, openCart, product, selectedVariant],
  )

  const disabled = useMemo<boolean>(() => {
    const existingItem = cart?.items?.find((item) => {
      const productID = typeof item.product === 'object' ? item.product?.id : item.product
      const variantID = item.variant
        ? typeof item.variant === 'object'
          ? item.variant?.id
          : item.variant
        : undefined

      if (productID === product.id) {
        if (product.enableVariants) {
          return variantID === selectedVariant?.id
        }
        return true
      }
    })

    if (existingItem) {
      const existingQuantity = existingItem.quantity

      if (product.enableVariants) {
        return existingQuantity >= (selectedVariant?.inventory || 0)
      }
      return existingQuantity >= (product.inventory || 0)
    }

    if (product.enableVariants) {
      if (!selectedVariant) {
        return true
      }

      if (selectedVariant.inventory === 0) {
        return true
      }
    } else {
      if (product.inventory === 0) {
        return true
      }
    }

    return false
  }, [selectedVariant, cart?.items, product])

  const needsChoice = product.enableVariants && !selectedVariant
  const firstType = product.variantTypes?.find((type) => typeof type === 'object')
  const optionName =
    firstType && typeof firstType === 'object' ? firstType.label.toLowerCase() : 'option'
  const outOfStock = product.enableVariants
    ? selectedVariant?.inventory === 0
    : product.inventory === 0

  return (
    <Button
      aria-label={justAdded ? 'Added to bag' : 'Add to bag'}
      className="w-full"
      disabled={(disabled || isLoading) && !adding}
      loading={adding}
      onClick={addToCart}
      size="lg"
      type="submit"
    >
      {adding ? null : justAdded ? (
        <Check className="size-[1.1rem]" strokeWidth={2} />
      ) : (
        <ShoppingBag className="size-[1.1rem]" strokeWidth={1.75} />
      )}
      {adding
        ? 'Adding to bag…'
        : justAdded
          ? 'Added to bag'
          : needsChoice
            ? `Choose a ${optionName}`
            : outOfStock
              ? 'Out of stock'
              : 'Add to bag'}
    </Button>
  )
}
