import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ArrowLeft, CalendarClock, Check, Play, RefreshCw, Repeat, Share2, Trophy, UserPlus, Users } from 'lucide-react'
import Avatar from '../../../Shared/components/Avatar'
import { useAuthStore } from '../../auth/useAuthStore'
import {
  apiError,
  getLeaderboardAPI,
  getTournamentAPI,
  joinTournamentAPI,
  type LeaderboardRow,
  type Tournament,
  type TournamentDetail,
} from '../api'
import { RankBadge, Spinner, StatusPill, fmtDate, fmtScore, medalColor, ordinal, timeUntil } from '../components/gameUi'
import InviteSheet from '../components/InviteSheet'
import { clearInvite, getInvite, inviteLink } from '../referral'

export default function TournamentPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const me = useAuthStore((s) => s.authUserName)
  const [data, setData] = useState<TournamentDetail | null>(null)
  const [board, setBoard] = useState<LeaderboardRow[]>([])
  const [error, setError] = useState<string | null>(null)
  const [joining, setJoining] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  // Who invited this player here (remembered from an invite link for a few days).
  const storedInvite = useMemo(() => getInvite(id), [id])
  const invitedBy = storedInvite && storedInvite !== me ? storedInvite : null

  const load = useCallback(async () => {
    try {
      const [d, b] = await Promise.all([getTournamentAPI(id), getLeaderboardAPI(id)])
      setData(d.data ?? null)
      setBoard(b.data ?? [])
    } catch (e) {
      setError(apiError(e, 'Could not load this tournament'))
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  // Keep the leaderboard fresh while the tournament is live.
  useEffect(() => {
    if (data?.tournament.status !== 'LIVE') return
    const t = setInterval(load, 15000)
    return () => clearInterval(t)
  }, [data?.tournament.status, load])

  if (error) return <p className="px-4 py-16 text-center text-[#5e5668]">{error}</p>
  if (!data) return <Spinner label="Loading tournament..." />

  const { tournament: t, game, my_entry, my_rank, attempts_left, podium } = data
  const joined = !!my_entry
  const open = t.status === 'LIVE' || t.status === 'UPCOMING'
  const banner = t.banner_url || game.banner_url || game.cover_url
  const outOfAttempts = attempts_left !== null && attempts_left <= 0

  const join = async () => {
    setJoining(true)
    try {
      await joinTournamentAPI(t.id, invitedBy)
      clearInvite(t.id)
      toast.success("You're in!")
      await load()
    } catch (e) {
      toast.error(apiError(e, 'Could not join'))
    } finally {
      setJoining(false)
    }
  }

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const play = () => navigate(`/play/${game.slug}?t=${t.id}`)

  return (
    <div className="mx-auto w-full max-w-[960px] px-4 pb-28 pt-4 lg:px-6 lg:pb-12 lg:pt-7">
      <div className="mb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(`/home/games/${game.slug}`)}
          aria-label="Back"
          className="grid h-10 w-10 place-items-center rounded-full border border-[#e9e9ec] bg-white hover:border-[#120a16]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <p className="text-[18px] font-bold">Tournament</p>
      </div>

      {!joined && open && invitedBy && (
        <div className="mb-4 flex items-center gap-3 rounded-[18px] bg-[#f4eefb] px-3.5 py-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#6e1fa3] text-[16px] font-bold uppercase text-white">
            {invitedBy.charAt(0)}
          </span>
          <p className="text-[14px] leading-[1.4] text-[#2d2435]">
            <b className="text-[#120a16]">@{invitedBy}</b> invited you to play in this tournament.
          </p>
        </div>
      )}

      {/* Banner */}
      <div className="relative h-[190px] overflow-hidden rounded-[24px] bg-[#2e180a] sm:h-[240px]">
        {banner && <img src={banner} alt="" className="h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-[#120a16]/45" />
        <StatusPill status={t.status} className="absolute left-4 top-4 !bg-white" />
        <div className="absolute bottom-4 left-5 right-5">
          <p className="text-[13px] font-semibold text-white/85">{game.title}</p>
          <h1 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-white sm:text-[30px]">{t.title}</h1>
        </div>
      </div>

      {/* Facts */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Fact
          label={t.status === 'UPCOMING' ? 'Starts in' : t.status === 'LIVE' ? 'Ends in' : 'Ended'}
          value={t.status === 'UPCOMING' ? timeUntil(t.starts_at) : t.status === 'LIVE' ? timeUntil(t.ends_at) : new Date(t.ends_at).toLocaleDateString()}
        />
        <Fact label="Players" value={`${t.player_count}${t.max_players > 0 ? ` / ${t.max_players}` : ''}`} />
        <Fact label="Attempts each" value={t.max_attempts > 0 ? String(t.max_attempts) : 'Unlimited'} />
        <Fact label="Entry" value="Free" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_336px]">
        {/* Left: podium + leaderboard */}
        <div className="flex min-w-0 flex-col gap-5">
          {podium.length > 0 && (
            <section className="rounded-[22px] border border-[#e9e9ec] bg-white p-5">
              <h2 className="text-[17px] font-bold">{t.status === 'ENDED' ? 'Winners' : 'Top 3 right now'}</h2>
              <div className="mt-4 grid grid-cols-3 items-end gap-2.5">
                {[1, 0, 2].map((i) => {
                  const p = podium[i]
                  if (!p) return <div key={i} />
                  const tall = p.rank === 1
                  return (
                    <div key={p.user_name} className="flex flex-col items-center text-center">
                      <div className="relative">
                        <Avatar src={p.image} name={p.name || p.user_name} size={tall ? 72 : 56} />
                        <span
                          className="absolute -bottom-1 left-1/2 grid h-6 min-w-6 -translate-x-1/2 place-items-center rounded-full px-1.5 text-[11px] font-bold text-white ring-2 ring-white"
                          style={{ background: medalColor(p.rank) }}
                        >
                          {p.rank}
                        </span>
                      </div>
                      <p className="mt-3 w-full truncate text-[14px] font-bold">{p.name || p.user_name}</p>
                      <p className="w-full truncate text-[12px] text-[#8e8496]">@{p.user_name}</p>
                      <div
                        className={`mt-2 w-full rounded-t-2xl ${tall ? 'h-20' : 'h-14'} flex flex-col items-center justify-center`}
                        style={{ background: `${medalColor(p.rank)}22` }}
                      >
                        <span className="text-[12px] font-semibold text-[#5e5668]">{ordinal(p.rank)}</span>
                        <span className="text-[15px] font-bold">{fmtScore(p.best_score)}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          <section className="overflow-hidden rounded-[22px] border border-[#e9e9ec] bg-white">
            <div className="flex items-center gap-2 px-5 pb-3 pt-4">
              <h2 className="flex-1 text-[17px] font-bold">Leaderboard</h2>
              <span className="text-[13px] text-[#8e8496]">{board.length} with a score</span>
              <button
                type="button"
                onClick={refresh}
                aria-label="Refresh leaderboard"
                className="grid h-8 w-8 place-items-center rounded-full text-[#5e5668] hover:bg-[#f5f5f7]"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
            {board.length === 0 ? (
              <p className="px-5 pb-6 text-[14px] text-[#8e8496]">
                {t.status === 'UPCOMING' ? 'Scores appear here once the tournament starts.' : 'No scores yet. Be the first!'}
              </p>
            ) : (
              <ol>
                {board.map((r) => {
                  const mine = r.user_name === me
                  return (
                    <li
                      key={r.user_name}
                      className={`flex items-center gap-3 border-t border-[#e9e9ec] px-4 py-2.5 ${mine ? 'bg-[#f4eefb]' : ''}`}
                    >
                      <RankBadge rank={r.rank} size="sm" />
                      <Avatar src={r.image} name={r.name || r.user_name} size={36} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold">
                          {r.name || r.user_name} {mine && <span className="text-[#6e1fa3]">(you)</span>}
                        </p>
                        <p className="truncate text-[12px] text-[#8e8496]">@{r.user_name}</p>
                      </div>
                      <span className="text-[15px] font-bold tabular-nums">{fmtScore(r.best_score)}</span>
                    </li>
                  )
                })}
              </ol>
            )}
          </section>
          <HowItWorks t={t} className="lg:hidden" />
        </div>

        {/* Right: action + rules */}
        <div className="order-first flex flex-col gap-4 lg:order-none lg:sticky lg:top-6 lg:self-start">
          <section className="rounded-[22px] border border-[#e9e9ec] bg-white p-5">
            {joined && (
              <div className="mb-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[#f5f5f7] px-3.5 py-3">
                  <p className="text-[12px] font-medium text-[#8e8496]">Your best</p>
                  <p className="text-[20px] font-bold tabular-nums">{my_entry!.best_at ? fmtScore(my_entry!.best_score) : '–'}</p>
                </div>
                <div className="rounded-2xl bg-[#f5f5f7] px-3.5 py-3">
                  <p className="text-[12px] font-medium text-[#8e8496]">Your rank</p>
                  <p className="text-[20px] font-bold">{my_rank ? ordinal(my_rank) : '–'}</p>
                </div>
              </div>
            )}

            {t.status === 'CANCELLED' ? (
              <p className="text-[14px] text-[#5e5668]">This tournament was cancelled.</p>
            ) : t.status === 'ENDED' ? (
              <p className="flex items-center gap-2 text-[14px] text-[#5e5668]">
                <Trophy className="h-4 w-4 text-[#b7791f]" /> This tournament has ended.
              </p>
            ) : !joined ? (
              <>
                <p className="text-[13px] text-[#8e8496]">Entry</p>
                <p className="text-[26px] font-bold tracking-[-0.02em]">Free</p>
                <button
                  type="button"
                  disabled={joining}
                  onClick={join}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#6e1fa3] py-3.5 text-[15px] font-semibold text-white hover:bg-[#5b1a8a] disabled:opacity-60"
                >
                  <Trophy className="h-4 w-4" /> {joining ? 'Joining...' : 'Join tournament'}
                </button>
              </>
            ) : t.status === 'UPCOMING' ? (
              <div className="flex items-start gap-2.5 rounded-2xl bg-[#e8f6ef] px-3.5 py-3 text-[14px] text-[#1f8a5b]">
                <Check className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <b>You're in.</b> Come back when it starts: {fmtDate(t.starts_at)}.
                </span>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  disabled={outOfAttempts}
                  onClick={play}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6e1fa3] py-3.5 text-[15px] font-semibold text-white hover:bg-[#5b1a8a] disabled:bg-[#e9e9ec] disabled:text-[#8e8496]"
                >
                  <Play className="h-4 w-4" /> {outOfAttempts ? 'No attempts left' : my_entry!.best_at ? 'Play again' : 'Play'}
                </button>
                {attempts_left !== null && (
                  <p className="mt-2 flex items-center justify-center gap-1.5 text-[13px] text-[#8e8496]">
                    <Repeat className="h-3.5 w-3.5" /> {attempts_left} of {t.max_attempts} attempts left
                  </p>
                )}
              </>
            )}
          </section>

          {open && data.bears && (data.bears.available || data.bears.my_wins > 0) && (
            <section className="flex items-start gap-3 rounded-[22px] bg-[#e8f1ff] p-[18px]">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-white">
                <img src="/games/golden-rush/blue-teddy.png" alt="" className="h-9 w-9 object-contain" />
              </div>
              <div>
                <p className="text-[16px] font-bold text-[#1d4fd7]">
                  {data.bears.my_wins === 0
                    ? 'Find the blue teddy bear'
                    : data.bears.my_wins === 1
                      ? 'You found a blue teddy bear!'
                      : `You found ${data.bears.my_wins} blue teddy bears!`}
                </p>
                <p className="mt-1 text-[14px] leading-[1.45] text-[#3b4a6b]">
                  {data.bears.my_wins === 0
                    ? `It's pure luck: it might run onto your track while you play. Catch it to win ₦${data.bears.prize.toLocaleString()}.`
                    : `₦${data.bears.my_prize.toLocaleString()} is yours. The Vhennus team will send it to you.${
                        data.bears.available ? ' Keep running, you could find another.' : ''
                      }`}
                </p>
              </div>
            </section>
          )}
          {open && joined && me && (
            <section className="flex flex-col gap-3.5 rounded-[22px] bg-[#f4eefb] p-[18px]">
              <div className="flex items-start gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-white text-[#6e1fa3]">
                  <UserPlus className="h-[22px] w-[22px]" />
                </div>
                <div>
                  <p className="text-[16px] font-bold">Invite friends</p>
                  <p className="mt-1 text-[14px] leading-[1.45] text-[#4f4659]">
                    Share your link. Friends count once they join this tournament and play a run.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#d9c7ee] bg-white text-[15px] font-semibold text-[#6e1fa3] hover:border-[#6e1fa3]"
              >
                <Share2 className="h-4 w-4" /> Share invite link
              </button>
            </section>
          )}
          {open && !joined && (
            <section className="flex items-start gap-3 rounded-[22px] border border-dashed border-[#d9c7ee] px-[18px] py-4">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-[#f4eefb] text-[#6e1fa3]">
                <UserPlus className="h-[18px] w-[18px]" />
              </div>
              <div>
                <p className="text-[15px] font-bold">Invite friends</p>
                <p className="mt-0.5 text-[13px] leading-[1.45] text-[#4f4659]">Join this tournament to get your own invite link.</p>
              </div>
            </section>
          )}
          <HowItWorks t={t} className="hidden lg:block" />
        </div>
      </div>
      {inviteOpen && me && (
        <InviteSheet link={inviteLink(t.id, me)} tournamentTitle={t.title} onClose={() => setInviteOpen(false)} />
      )}
    </div>
  )
}

function HowItWorks({ t, className = '' }: { t: Tournament; className?: string }) {
  return (
    <section className={`rounded-[22px] border border-[#e9e9ec] bg-white p-5 ${className}`}>
      <h2 className="text-[17px] font-bold">How it works</h2>
      <ul className="mt-3 flex flex-col gap-2.5 text-[14px] text-[#5e5668]">
        <Rule icon={<Users className="h-3.5 w-3.5" />}>Join for free, then play while the tournament is live.</Rule>
        <Rule icon={<Repeat className="h-3.5 w-3.5" />}>
          {t.max_attempts > 0 ? `You get ${t.max_attempts} attempts. Your best score counts.` : 'Play as often as you like. Your best score counts.'}
        </Rule>
        <Rule icon={<Trophy className="h-3.5 w-3.5" />}>Highest score wins. On a tie, whoever got there first ranks higher.</Rule>
        <Rule icon={<CalendarClock className="h-3.5 w-3.5" />}>
          {fmtDate(t.starts_at)} to {fmtDate(t.ends_at)}
        </Rule>
      </ul>
      {t.description && <p className="mt-4 whitespace-pre-wrap border-t border-[#e9e9ec] pt-4 text-[14px] leading-[1.55] text-[#5e5668]">{t.description}</p>}
    </section>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[#f5f5f7] px-3.5 py-3">
      <p className="text-[12px] font-medium text-[#8e8496]">{label}</p>
      <p className="truncate text-[18px] font-bold tracking-[-0.01em]">{value}</p>
    </div>
  )
}

function Rule({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span className="mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full bg-[#e8f6ef] text-[#1f8a5b]">{icon}</span>
      <span>{children}</span>
    </li>
  )
}
