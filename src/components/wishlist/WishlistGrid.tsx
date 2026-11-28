'use client'

import type { Product } from '@/payload-types'

import { ProductGridItem } from '@/components/ProductGridItem'
import { useWishlist } from '@/providers/Wishlist'
import { Heart } from 'lucide-react'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'

const API = `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/api/products`

/** Saved products, loaded from the store by ID. Unpublished or deleted ones drop out. */
export function WishlistGrid() {
  const { ids, ready, remove } = useWishlist()
  const [products, setProducts] = useState<Product[] | null>(null)

  const key = ids.join(',')

  useEffect(() => {
    if (!ready) return
    if (!ids.length) {
      setProducts([])
      return
    }

    const controller = new AbortController()
    const params = new URLSearchParams({ depth: '1', limit: String(ids.length), draft: 'false' })
    ids.forEach((id, i) => params.append(`where[id][in][${i}]`, String(id)))

    fetch(`${API}?${params}`, { credentials: 'include', signal: controller.signal })
      .then((res) => (res.ok ? res.json() : { docs: [] }))
      .then((data: { docs?: Product[] }) => {
        const byId = new Map((data.docs || []).map((product) => [product.id, product]))
        // Keep the saved order (newest first) and forget products that no longer exist
        ids.filter((id) => !byId.has(id)).forEach(remove)
        setProducts(ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p)))
      })
      .catch(() => {})

    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key])

  const count = products?.length ?? 0

  return (
    <>
      <div className="mb-10 flex flex-col items-center border-b border-line pb-10 text-center">
        <p className="eyebrow">Saved favourites</p>
        <h1 className="mt-4 text-title text-cocoa">My wishlist</h1>
        <p className="mt-3 text-[0.9375rem] text-taupe" role="status">
          {products === null
            ? 'Loading…'
            : `${count} ${count === 1 ? 'item' : 'items'} saved on this device`}
        </p>
      </div>

      {products === null ? (
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <li className="aspect-[4/6] animate-pulse rounded-2xl bg-sand" key={i} />
          ))}
        </ul>
      ) : products.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => (
            <li key={product.id}>
              <ProductGridItem product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-line bg-card px-6 py-16 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-sand">
            <Heart className="size-7 text-gold" strokeWidth={1.25} />
          </span>
          <p className="mt-5 font-display text-[2rem] leading-tight text-cocoa">
            Your wishlist is empty
          </p>
          <p className="mt-2 text-taupe">Tap the heart on any product to save it here.</p>
          <Link
            className="mt-7 inline-flex h-12 items-center rounded-full bg-cocoa px-8 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-gold-deep"
            href="/shop"
          >
            Explore products
          </Link>
        </div>
      )}
    </>
  )
}
