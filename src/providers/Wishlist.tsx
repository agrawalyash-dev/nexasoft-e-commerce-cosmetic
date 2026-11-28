'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'wishlist:v1'
const MAX_ITEMS = 100

type WishlistContext = {
  /** Product IDs, most recently added first */
  ids: number[]
  count: number
  /** False until the saved list has been read from the browser */
  ready: boolean
  has: (id: number) => boolean
  toggle: (id: number) => boolean
  remove: (id: number) => void
}

const Context = createContext<WishlistContext | null>(null)

const read = (): number[] => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(parsed)
      ? parsed.map(Number).filter((id) => Number.isInteger(id) && id > 0)
      : []
  } catch {
    return []
  }
}

const write = (ids: number[]) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Private mode or storage full: the list still works for this visit
  }
}

/** Saved products, kept in this browser so it works without signing in. */
export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<number[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setIds(read())
    setReady(true)

    // Keep several open tabs in step
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setIds(read())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const has = useCallback((id: number) => ids.includes(id), [ids])

  const toggle = useCallback((id: number) => {
    let added = false
    setIds((current) => {
      added = !current.includes(id)
      const next = added
        ? [id, ...current].slice(0, MAX_ITEMS)
        : current.filter((item) => item !== id)
      write(next)
      return next
    })
    return added
  }, [])

  const remove = useCallback((id: number) => {
    setIds((current) => {
      const next = current.filter((item) => item !== id)
      write(next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({ ids, count: ids.length, ready, has, toggle, remove }),
    [ids, ready, has, toggle, remove],
  )

  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useWishlist() {
  const context = useContext(Context)
  if (!context) throw new Error('useWishlist must be used inside WishlistProvider')
  return context
}
