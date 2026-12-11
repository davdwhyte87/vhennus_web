/**
 * Meta (Facebook) Pixel helpers. The base code and the first PageView live in index.html;
 * this file reports page changes inside the app and the events the ads optimise for.
 * Every call is safe when an ad blocker stopped the pixel from loading.
 */
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

type Fbq = (...args: unknown[]) => void

declare global {
  interface Window {
    /** Meta Pixel, loaded in index.html. Missing if an ad blocker stopped it. */
    fbq?: Fbq
  }
}

function fbq(...args: unknown[]) {
  try {
    window.fbq?.(...args)
  } catch {
    /* tracking must never break the app */
  }
}

/** A standard Meta event, such as CompleteRegistration or ViewContent. */
export function trackMeta(event: string, params?: Record<string, unknown>) {
  fbq('track', event, params ?? {})
}

/** A custom event (shows under Custom events in Events Manager; turn it into a custom conversion there). */
export function trackMetaCustom(event: string, params?: Record<string, unknown>) {
  fbq('trackCustom', event, params ?? {})
}

/**
 * Sends a PageView each time the route changes. index.html already sent one for the
 * page the visitor landed on, so that first path is skipped.
 */
export function MetaPixelPageViews() {
  const { pathname } = useLocation()
  const lastPath = useRef(pathname)
  useEffect(() => {
    if (pathname === lastPath.current) return
    lastPath.current = pathname
    fbq('track', 'PageView')
  }, [pathname])
  return null
}
