/**
 * Tournament invites. A player's invite link is
 *   /home/games/tournament/<id>?ref=<their username>
 * When someone opens it, the referrer is remembered on this device for INVITE_DAYS, so it
 * survives logging in or signing up first. It is sent with the join request; the server
 * decides whether it counts (the referrer must be another player in the same tournament).
 * The most recent link opened for a tournament wins until the player joins.
 */
export const INVITE_DAYS = 3
const TTL_MS = INVITE_DAYS * 24 * 60 * 60 * 1000
const key = (tournamentId: string) => `vh_tref_${tournamentId}`

/** Call once at startup, before routing (and any login redirect) can drop the query string. */
export function captureInviteFromUrl(href: string = window.location.href) {
  try {
    const url = new URL(href)
    const m = url.pathname.match(/\/home\/games\/tournament\/([^/?#]+)/)
    const ref = url.searchParams.get('ref')?.trim().replace(/^@/, '')
    if (!m || !ref || ref.length > 50 || /[\s/?#&]/.test(ref)) return
    localStorage.setItem(key(decodeURIComponent(m[1])), JSON.stringify({ ref, at: Date.now() }))
  } catch {
    // storage unavailable (private mode etc.): the invite just isn't remembered
  }
}

/** Who invited this device to the tournament, if that was within INVITE_DAYS. */
export function getInvite(tournamentId: string): string | null {
  try {
    const raw = localStorage.getItem(key(tournamentId))
    if (!raw) return null
    const v = JSON.parse(raw) as { ref?: string; at?: number }
    if (!v.ref || !v.at || Date.now() - v.at > TTL_MS) {
      localStorage.removeItem(key(tournamentId))
      return null
    }
    return v.ref
  } catch {
    return null
  }
}

export function clearInvite(tournamentId: string) {
  try {
    localStorage.removeItem(key(tournamentId))
  } catch {
    // ignore
  }
}

export const inviteLink = (tournamentId: string, userName: string) =>
  `${window.location.origin}/home/games/tournament/${encodeURIComponent(tournamentId)}?ref=${encodeURIComponent(userName)}`
