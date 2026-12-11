import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { ExternalLink, Loader2, Pencil, Plus, ShieldAlert, UserPlus } from 'lucide-react'
import AppCard from '../../../Shared/components/AppCard.tsx'
import PageHeader from '../../../Shared/components/PageHeader.tsx'
import {
  adminCreateTournamentAPI,
  adminListTournamentsAPI,
  adminUpdateTournamentAPI,
  apiError,
  listGamesAPI,
  type Game,
  type Tournament,
} from '../../games/api.ts'
import { StatusPill, fmtDate } from '../../games/components/gameUi.tsx'
import TournamentReviewPanel from './TournamentReviewPanel.tsx'
import TournamentReferralsPanel from './TournamentReferralsPanel.tsx'
import TournamentBearsPanel from './TournamentBearsPanel.tsx'

/** `<input type="datetime-local">` works in local time; the API wants UTC ISO. */
const toLocalInput = (iso: string) => {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
const fromLocalInput = (v: string) => new Date(v).toISOString()

interface Form {
  id: string | null
  game_slug: string
  title: string
  description: string
  banner_url: string
  starts_at: string
  ends_at: string
  max_attempts: string
  max_players: string
  is_cancelled: boolean
}

const blank = (slug: string): Form => {
  const start = new Date(Date.now() + 60 * 60 * 1000)
  start.setMinutes(0, 0, 0)
  const end = new Date(start.getTime() + 2 * 24 * 60 * 60 * 1000)
  return {
    id: null,
    game_slug: slug,
    title: '',
    description: '',
    banner_url: '',
    starts_at: toLocalInput(start.toISOString()),
    ends_at: toLocalInput(end.toISOString()),
    max_attempts: '5',
    max_players: '0',
    is_cancelled: false,
  }
}

const input = 'h-11 w-full rounded-[12px] border border-[#e9e9ec] bg-white px-3 text-[14px] outline-none focus:border-[#120a16]'
const label = 'mb-1.5 block text-[13px] font-semibold text-[#120a16]'

export default function AdminTournamentsPage() {
  const [games, setGames] = useState<Game[]>([])
  const [items, setItems] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState<Form | null>(null)
  const [saving, setSaving] = useState(false)
  // One panel open at a time under a tournament: its anti-cheat review or its referrals.
  const [panel, setPanel] = useState<{ id: string; kind: 'review' | 'referrals' | 'bears' } | null>(null)
  const togglePanel = (id: string, kind: 'review' | 'referrals' | 'bears') =>
    setPanel((p) => (p && p.id === id && p.kind === kind ? null : { id, kind }))

  const load = async () => {
    try {
      const [g, t] = await Promise.all([listGamesAPI(), adminListTournamentsAPI()])
      setGames(g.data ?? [])
      setItems(t.data ?? [])
    } catch (e) {
      toast.error(apiError(e, 'Unable to load tournaments'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const gameTitle = (id: string) => games.find((g) => g.id === id)?.title ?? id
  const gameSlug = (id: string) => games.find((g) => g.id === id)?.slug ?? ''

  const edit = (t: Tournament) =>
    setForm({
      id: t.id,
      game_slug: gameSlug(t.game_id),
      title: t.title,
      description: t.description,
      banner_url: t.banner_url,
      starts_at: toLocalInput(t.starts_at),
      ends_at: toLocalInput(t.ends_at),
      max_attempts: String(t.max_attempts),
      max_players: String(t.max_players),
      is_cancelled: t.is_cancelled,
    })

  const save = async () => {
    if (!form) return
    if (!form.title.trim()) return toast.error('Add a title')
    if (new Date(form.ends_at) <= new Date(form.starts_at)) return toast.error('End must be after start')
    setSaving(true)
    const body = {
      game_slug: form.game_slug,
      title: form.title.trim(),
      description: form.description,
      banner_url: form.banner_url.trim(),
      starts_at: fromLocalInput(form.starts_at),
      ends_at: fromLocalInput(form.ends_at),
      max_attempts: Math.max(0, parseInt(form.max_attempts || '0', 10) || 0),
      max_players: Math.max(0, parseInt(form.max_players || '0', 10) || 0),
      is_cancelled: form.is_cancelled,
    }
    try {
      if (form.id) await adminUpdateTournamentAPI(form.id, body)
      else await adminCreateTournamentAPI(body)
      toast.success(form.id ? 'Tournament updated' : 'Tournament created')
      setForm(null)
      await load()
    } catch (e) {
      toast.error(apiError(e, 'Could not save'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Tournaments"
        description="Create free game tournaments. Players join, play during the window, and the best score wins."
        action={
          !form && games.length > 0 ? (
            <button
              type="button"
              onClick={() => setForm(blank(games[0].slug))}
              className="flex items-center gap-1.5 rounded-full bg-[#6e1fa3] px-4 py-2.5 text-[14px] font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> New tournament
            </button>
          ) : undefined
        }
      />

      {form && (
        <AppCard className="mt-6 p-5">
          <p className="mb-4 text-[17px] font-bold">{form.id ? 'Edit tournament' : 'New tournament'}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label}>Game</label>
              <select className={input} value={form.game_slug} onChange={(e) => setForm({ ...form, game_slug: e.target.value })}>
                {games.map((g) => (
                  <option key={g.id} value={g.slug}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Title</label>
              <input className={input} value={form.title} maxLength={100} placeholder="Golden Rush Weekend Cup" onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className={label}>Starts (your local time)</label>
              <input type="datetime-local" className={input} value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
            </div>
            <div>
              <label className={label}>Ends (your local time)</label>
              <input type="datetime-local" className={input} value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
            </div>
            <div>
              <label className={label}>Attempts per player (0 = unlimited)</label>
              <input type="number" min={0} className={input} value={form.max_attempts} onChange={(e) => setForm({ ...form, max_attempts: e.target.value })} />
            </div>
            <div>
              <label className={label}>Max players (0 = no limit)</label>
              <input type="number" min={0} className={input} value={form.max_players} onChange={(e) => setForm({ ...form, max_players: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className={label}>Banner image URL (optional, uses the game cover if empty)</label>
              <input className={input} value={form.banner_url} placeholder="https://..." onChange={(e) => setForm({ ...form, banner_url: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className={label}>Description and prizes (shown to players)</label>
              <textarea
                rows={4}
                className="w-full rounded-[12px] border border-[#e9e9ec] p-3 text-[14px] outline-none focus:border-[#120a16]"
                value={form.description}
                placeholder="Top 3 get a shout-out on the Vhennus feed."
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            {form.id && (
              <label className="flex items-center gap-2 text-[14px] sm:col-span-2">
                <input type="checkbox" className="accent-[#d0342a]" checked={form.is_cancelled} onChange={(e) => setForm({ ...form, is_cancelled: e.target.checked })} />
                Cancelled (hidden from players, scores stop counting)
              </label>
            )}
          </div>
          <div className="mt-5 flex gap-2">
            <button type="button" disabled={saving} onClick={save} className="rounded-full bg-[#6e1fa3] px-5 py-2.5 text-[14px] font-semibold text-white disabled:opacity-60">
              {saving ? 'Saving…' : form.id ? 'Save changes' : 'Create tournament'}
            </button>
            <button type="button" onClick={() => setForm(null)} className="rounded-full border border-[#e9e9ec] px-5 py-2.5 text-[14px] font-semibold">
              Cancel
            </button>
          </div>
        </AppCard>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-[#5e5668]">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading tournaments…
        </div>
      ) : (
        <AppCard className="mt-6 overflow-hidden">
          {items.length === 0 ? (
            <p className="p-5 text-[14px] text-[#5e5668]">No tournaments yet.</p>
          ) : (
            items.map((t, i) => (
              <div key={t.id} className={i > 0 ? 'border-t border-[#e9e9ec]' : ''}>
              <div className="flex flex-wrap items-center gap-3 px-4 py-3.5">
                <div className="min-w-0 basis-full sm:flex-1 sm:basis-auto">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[15px] font-semibold">{t.title}</p>
                    <StatusPill status={t.status} />
                  </div>
                  <p className="text-[13px] text-[#8e8496]">
                    {gameTitle(t.game_id)} · {fmtDate(t.starts_at)} → {fmtDate(t.ends_at)} · {t.player_count} {t.player_count === 1 ? 'player' : 'players'} ·{' '}
                    {t.max_attempts > 0 ? `${t.max_attempts} attempts` : 'unlimited attempts'}
                  </p>
                </div>
                <a
                  href={`/home/games/tournament/${t.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 rounded-full border border-[#e9e9ec] px-3 py-1.5 text-[13px] font-semibold"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Leaderboard
                </a>
                <button
                  type="button"
                  onClick={() => togglePanel(t.id, 'review')}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-[13px] font-semibold ${
                    panel?.id === t.id && panel.kind === 'review' ? 'border-[#120a16] bg-[#120a16] text-white' : 'border-[#e9e9ec]'
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5" /> Review
                </button>
                <button
                  type="button"
                  onClick={() => togglePanel(t.id, 'referrals')}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-[13px] font-semibold ${
                    panel?.id === t.id && panel.kind === 'referrals' ? 'border-[#120a16] bg-[#120a16] text-white' : 'border-[#e9e9ec]'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" /> Referrals
                </button>
                <button
                  type="button"
                  onClick={() => togglePanel(t.id, 'bears')}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-[13px] font-semibold ${
                    panel?.id === t.id && panel.kind === 'bears' ? 'border-[#120a16] bg-[#120a16] text-white' : 'border-[#e9e9ec]'
                  }`}
                >
                  <img src="/games/golden-rush/blue-teddy.png" alt="" className="h-4 w-4 object-contain" /> Bears
                </button>
                <button type="button" onClick={() => edit(t)} className="flex items-center gap-1 rounded-full border border-[#e9e9ec] px-3 py-1.5 text-[13px] font-semibold">
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
              </div>
              {panel?.id === t.id && panel.kind === 'review' && <TournamentReviewPanel tournamentId={t.id} />}
              {panel?.id === t.id && panel.kind === 'referrals' && <TournamentReferralsPanel tournamentId={t.id} title={t.title} />}
              {panel?.id === t.id && panel.kind === 'bears' && <TournamentBearsPanel tournamentId={t.id} />}
              </div>
            ))
          )}
        </AppCard>
      )}
    </div>
  )
}
