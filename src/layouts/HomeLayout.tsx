import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import HomeBottomNav from '../features/Feed/Components/HomeBottomNav.tsx'
import AppSideNav from '../Shared/components/AppSideNav.tsx'
import GlobalCallBanner from '../features/groups/components/GlobalCallBanner.tsx'
import {
  configureServiceWorkerPush,
  ensurePushToken,
} from '../Shared/firebase.ts'
import { registerPushToken } from '../features/notifications/api.ts'

let pushBootstrapped = false

const FULL_BLEED_PATTERNS = [
  /^\/home\/chats\/?$/,
  /\/home\/groups\/[^/]+\/call\/?$/,
  /\/chat\/single_chat\//,
  /\/home\/groups\/[^/]+\/?$/,
]

/**
 * Conversation screens (1:1 chat, group chat, call page) manage their own
 * width + sticky chrome, so they render full-bleed. Everything else gets a
 * centered column that actually uses desktop space (5xl, not 3xl).
 * `/join` and `/settings` are forms — they stay in the capped column.
 */
function isFullBleed(pathname: string) {
  if (pathname.includes('/join') || pathname.includes('/settings')) return false
  return FULL_BLEED_PATTERNS.some((re) => re.test(pathname))
}

const HomeLayout: React.FC = () => {
  const { pathname } = useLocation()
  const fullBleed = isFullBleed(pathname)

  // Push bootstrap (once per session): silent token refresh when the user
  // already granted permission on this browser.
  useEffect(() => {
    configureServiceWorkerPush()
    if (pushBootstrapped) return
    pushBootstrapped = true
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      ensurePushToken()
        .then((token) => {
          if (token) return registerPushToken(token)
        })
        .catch(() => {
          /* best-effort */
        })
    }
  }, [])

  // Fresh install (browser menu, etc.). Never request permission here: the
  // appinstalled event is not a user gesture, so the browser would silently
  // ignore the request. If permission is already granted we can still mint
  // and register the token; otherwise the in-app prompt (PwaInstallPrompt)
  // asks for a tap on the next launch.
  useEffect(() => {
    const onInstalled = () => {
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        ensurePushToken()
          .then((token) => {
            if (token) return registerPushToken(token)
          })
          .catch(() => {
            /* best-effort */
          })
      }
    }
    window.addEventListener('appinstalled', onInstalled)
    return () => window.removeEventListener('appinstalled', onInstalled)
  }, [])

  return (
    <div className="min-h-screen bg-white text-[#120a16]">
      <div className="flex min-h-screen w-full">
        <AppSideNav />

        <div className="min-w-0 flex-1">
          {fullBleed ? (
            <div className="w-full">
              <div className="px-4 sm:px-6">
                <GlobalCallBanner />
              </div>
              <Outlet />
            </div>
          ) : (
            <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-6 sm:px-6 lg:px-8">
              <GlobalCallBanner />
              <Outlet />
            </div>
          )}
          <HomeBottomNav />
        </div>
      </div>
    </div>
  )
}

export default HomeLayout
