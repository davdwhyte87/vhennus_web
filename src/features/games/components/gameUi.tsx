import { Trophy } from 'lucide-react'
import type { Tournament, TournamentStatus } from '../api'

export const fmtScore = (n: number) => n.toLocaleString('en-US')

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** "2d 4h", "3h 12m", "8m" until (or since) a time. */
export function timeUntil(iso: string, now = Date.now()): string {
  let ms = Math.abs(new Date(iso).getTime() - now)
  const d = Math.floor(ms / 864e5)
  ms -= d * 864e5
  const h = Math.floor(ms / 36e5)
  ms -= h * 36e5
  const m = Math.max(1, Math.floor(ms / 6e4))
  if (d > 0) return `${d}d ${h}h`
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

/** One line under a tournament's title: when it starts/ends. */
export function whenLine(t: Pick<Tournament, 'status' | 'starts_at' | 'ends_at'>): string {
  switch (t.status) {
    case 'UPCOMING':
      return `Starts in ${timeUntil(t.starts_at)} · ${fmtDate(t.starts_at)}`
    case 'LIVE':
      return `Ends in ${timeUntil(t.ends_at)}`
    case 'ENDED':
      return `Ended ${fmtDate(t.ends_at)}`
    default:
      return 'Cancelled'
  }
}

const STATUS_STYLE: Record<TournamentStatus, [string, string, string]> = {
  LIVE: ['Live now', 'bg-[#e8f6ef] text-[#1f8a5b]', 'bg-[#1f8a5b]'],
  UPCOMING: ['Upcoming', 'bg-[#f4eefb] text-[#6e1fa3]', 'bg-[#6e1fa3]'],
  ENDED: ['Ended', 'bg-[#f2f2f4] text-[#5e5668]', 'bg-[#8e8496]'],
  CANCELLED: ['Cancelled', 'bg-[#fdecea] text-[#d0342a]', 'bg-[#d0342a]'],
}

export function StatusPill({ status, className = '' }: { status: TournamentStatus; className?: string }) {
  const [label, cls, dot] = STATUS_STYLE[status]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold ${cls} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot} ${status === 'LIVE' ? 'animate-pulse' : ''}`} />
      {label}
    </span>
  )
}

const MEDAL = ['#f5a524', '#a7a3ad', '#c98a5a']

/** Rank badge: a coloured trophy for the top three, "#12" otherwise. */
export function RankBadge({ rank, size = 'md' }: { rank: number | null; size?: 'sm' | 'md' }) {
  const box = size === 'sm' ? 'h-8 w-8 text-[12px]' : 'h-10 w-10 text-[14px]'
  if (rank == null) {
    return <span className={`grid ${box} shrink-0 place-items-center rounded-xl bg-[#f2f2f4] font-bold text-[#8e8496]`}>–</span>
  }
  if (rank <= 3) {
    const c = MEDAL[rank - 1]
    return (
      <span className={`grid ${box} shrink-0 place-items-center rounded-xl`} style={{ background: `${c}26` }}>
        <Trophy className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} style={{ color: c }} />
      </span>
    )
  }
  return <span className={`grid ${box} shrink-0 place-items-center rounded-xl bg-[#f2f2f4] font-bold text-[#5e5668]`}>#{rank}</span>
}

export function medalColor(rank: number): string {
  return MEDAL[rank - 1] ?? '#8e8496'
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20">
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#e9e9ec] border-t-[#6e1fa3]" />
      {label && <p className="text-[14px] text-[#8e8496]">{label}</p>}
    </div>
  )
}
