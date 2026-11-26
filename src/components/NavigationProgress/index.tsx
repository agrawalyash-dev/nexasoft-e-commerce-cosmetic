'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

const START_EVENT = 'storefront:navigation-start'

/** Call before router.push / router.replace so the bar also shows for code navigation */
export const startNavigationProgress = () => {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(START_EVENT))
}

/**
 * Thin bar at the top of the page while the next page is loading,
 * so every click on a link gives immediate feedback.
 */
export function NavigationProgress() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle')
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Finish when the URL actually changes
  useEffect(() => {
    setState((current) => (current === 'loading' ? 'done' : current))
    hideTimer.current = setTimeout(() => setState('idle'), 400)
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current)
    }
  }, [pathname, searchParams])

  useEffect(() => {
    const start = () => setState('loading')

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

      const anchor = (event.target as HTMLElement | null)?.closest('a')
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return

      const href = anchor.getAttribute('href')
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:'))
        return

      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/api')) return
      if (url.pathname === window.location.pathname && url.search === window.location.search) return

      start()
    }

    document.addEventListener('click', onClick, true)
    window.addEventListener(START_EVENT, start)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener(START_EVENT, start)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] overflow-hidden"
    >
      <div
        className={
          state === 'loading'
            ? 'h-full w-[85%] bg-rose transition-[width] duration-[3000ms] ease-out'
            : state === 'done'
              ? 'h-full w-full bg-rose opacity-0 transition-[width,opacity] duration-300'
              : 'h-full w-0 bg-rose opacity-0'
        }
      />
    </div>
  )
}
