'use client'

import { useEcommerce } from '@payloadcms/plugin-ecommerce/client/react'
import { useCallback, useEffect, useRef } from 'react'

/**
 * Once a cart has been turned into an order it is marked `purchasedAt` and must
 * never be used again. The ecommerce provider keeps the cart ID in state and
 * localStorage, so without this guard a shopper could keep adding items to an
 * already-ordered cart and the next checkout fails with
 * "This cart has already been ordered."
 */

// Must match the EcommerceProvider `syncLocalStorage` key (plugin default: 'cart').
const CART_STORAGE_KEY = 'cart'

type CartState = 'ok' | 'stale' | 'unknown'

/**
 * Asks the server directly whether a cart is still usable. Unlike the plugin's
 * `refreshCart()`, this sends the guest-cart secret, so a valid guest cart is
 * never mistaken for a missing one.
 *
 * - `stale`: cart is purchased, deleted, or not readable by this shopper
 * - `unknown`: network/server problem, so leave the session alone
 */
export const checkCartState = async (cartID: unknown): Promise<CartState> => {
  if (cartID === null || cartID === undefined || cartID === '') return 'unknown'

  let secret: string | null = null
  try {
    secret = window.localStorage.getItem(`${CART_STORAGE_KEY}_secret`)
  } catch {
    // storage unavailable
  }

  const params = new URLSearchParams({ depth: '0', 'select[purchasedAt]': 'true' })
  if (secret) params.set('secret', secret)

  try {
    const res = await fetch(`/api/carts/${encodeURIComponent(String(cartID))}?${params}`, {
      credentials: 'include',
    })
    if (res.status === 404 || res.status === 403) return 'stale'
    if (!res.ok) return 'unknown'
    const doc = (await res.json()) as { purchasedAt?: string | null }
    return doc?.purchasedAt ? 'stale' : 'ok'
  } catch {
    return 'unknown'
  }
}

/** Drops the cart session and reloads so the provider starts with a fresh bag. */
export const useResetStaleCart = () => {
  const { cart, clearSession } = useEcommerce()
  const resetting = useRef(false)
  const cartID = (cart as { id?: unknown } | undefined)?.id

  const reset = useCallback(() => {
    if (resetting.current) return
    resetting.current = true
    clearSession()
    window.location.reload()
  }, [clearSession])

  /** Returns true if the cart was stale and a reset was started. */
  const resetIfStale = useCallback(async () => {
    if ((await checkCartState(cartID)) !== 'stale') return false
    reset()
    return true
  }, [cartID, reset])

  return { cartID, reset, resetIfStale }
}

export const CartGuard: React.FC = () => {
  const { cart } = useEcommerce()
  const { cartID, reset, resetIfStale } = useResetStaleCart()
  const purchasedAt = (cart as { purchasedAt?: string | null } | undefined)?.purchasedAt
  const checkedID = useRef<unknown>(undefined)

  // Fast path: the loaded cart already says it was ordered.
  useEffect(() => {
    if (purchasedAt) reset()
  }, [purchasedAt, reset])

  // Verify every cart ID the provider settles on (restored from localStorage,
  // picked from the user's carts, etc.) once against the server.
  useEffect(() => {
    if (cartID === undefined || cartID === null || checkedID.current === cartID) return
    checkedID.current = cartID
    void resetIfStale()
  }, [cartID, resetIfStale])

  return null
}
