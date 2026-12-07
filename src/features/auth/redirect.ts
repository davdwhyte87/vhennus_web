/**
 * Remembers where a signed-out visitor was trying to go (for example a tournament link),
 * so they land there after signing in, signing up or confirming their email.
 *
 * The destination travels as `?next=` between the auth pages and is also kept in
 * localStorage, because a new user may hop Login → Signup → Confirm email, reload, or
 * open the app in another tab on the way. It expires after a day so an abandoned link
 * doesn't hijack a later sign-in.
 */
const KEY = 'vh-after-login'
const MAX_AGE_MS = 24 * 60 * 60 * 1000
export const DEFAULT_AFTER_LOGIN = '/home/feeds'

/** Auth pages and the landing page are never a destination. */
const NOT_A_DESTINATION = ['/login', '/signup', '/confirm_email', '/forgot_password', '/logout']

/**
 * Accepts only paths on this site: a single leading slash, no scheme or `//host`,
 * no backslashes or control characters. Anything else returns null, so a shared
 * `/login?next=https://evil.site` can't send people off-site.
 */
export function safeNext(raw: string | null | undefined): string | null {
  if (!raw) return null
  const path = raw.trim()
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) return null
  if (/[\\\u0000-\u001f]/.test(path)) return null
  const pathname = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  if (pathname === '/' || NOT_A_DESTINATION.includes(pathname)) return null
  return path
}

export function saveRedirect(path: string | null | undefined): void {
  const next = safeNext(path)
  if (!next) return
  try {
    localStorage.setItem(KEY, JSON.stringify({ path: next, at: Date.now() }))
  } catch {
    /* storage unavailable: the ?next= link still carries it */
  }
}

function readSaved(): string | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const { path, at } = JSON.parse(raw) as { path?: string; at?: number }
    if (!at || Date.now() - at > MAX_AGE_MS) return null
    return safeNext(path)
  } catch {
    return null
  }
}

export function clearRedirect(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

/** Where to go once signed in: `?next=`, else the saved link, else the feed. Clears the saved link. */
export function takeRedirect(search?: string): string {
  const fromQuery = safeNext(new URLSearchParams(search ?? '').get('next'))
  const target = fromQuery ?? readSaved() ?? DEFAULT_AFTER_LOGIN
  clearRedirect()
  return target
}

/** Keeps `?next=` on links between auth pages, e.g. withNext('/signup', location.search). */
export function withNext(path: string, search?: string): string {
  const next = safeNext(new URLSearchParams(search ?? '').get('next'))
  return next ? `${path}?next=${encodeURIComponent(next)}` : path
}
