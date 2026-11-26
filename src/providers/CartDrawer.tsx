'use client'

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'

type CartDrawerContextType = {
  isOpen: boolean
  setOpen: (open: boolean) => void
  openCart: () => void
}

const CartDrawerContext = createContext<CartDrawerContextType>({
  isOpen: false,
  setOpen: () => {},
  openCart: () => {},
})

/** Lets any component open the bag drawer, for example right after "Add to bag". */
export function CartDrawerProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false)
  const openCart = useCallback(() => setOpen(true), [])
  const value = useMemo(() => ({ isOpen, setOpen, openCart }), [isOpen, openCart])
  return <CartDrawerContext.Provider value={value}>{children}</CartDrawerContext.Provider>
}

export const useCartDrawer = () => useContext(CartDrawerContext)
