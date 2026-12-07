import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Gamepad2 } from 'lucide-react'
import { apiError, getActivityAPI, type ActivityItem, type ActivityResp } from '../api'
import { RankBadge, Spinner, StatusPill, fmtScore, ordinal, plural, whenLine } from '../components/gameUi'

export default function GameActivityPage() {
  const navigate = useNavigate()
  const [data, setData] = useState<ActivityResp | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getActivityAPI()
      .then((r) => setData(r.data ?? null))
      .catch((e) => setError(apiError(e, 'Could not load your activity')))
  }, [])

  const current = data?.items.filter((i) => i.status === 'LIVE' || i.status === 'UPCOMING') ?? []
  const past = data?.items.filter((i) => i.status === 'ENDED' || i.status === 'CANCELLED') ?? []

  return (
    <div className="mx-auto w-full max-w-[960px] px-4 pb-28 pt-4 lg:px-6 lg:pb-12 lg:pt-7">
      <div className="mb-5 flex items-center gap-3.5">
        <button
          type="button"
          onClick={() => navigate('/home/games')}
          aria-label="Back to games"
          className="grid h-10 w-10 place-items-center rounded-full border border-[#e9e9ec] bg-white hover:border-[#120a16]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] lg:text-[26px]">My activity</h1>
          <p className="text-[14px] text-[#8e8496]">Your tournaments and results</p>
        </div>
      </div>

      {error ? (
        <p className="py-12 text-center text-[#5e5668]">{error}</p>
      ) : !data ? (
        <Spinner label="Loading..." />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Stat label="Tournaments" value={String(data.tournaments_played)} />
            <Stat label="Wins" value={String(data.wins)} />
            <Stat label="Top 3 finishes" value={String(data.podiums)} />
            <Stat label="Best score" value={fmtScore(data.best_score)} />
          </div>

          {data.items.length === 0 ? (
            <div className="mt-12 flex flex-col items-center text-center">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-[#f5f5f7]">
                <Gamepad2 className="h-8 w-8 text-[#6e1fa3]" />
              </div>
              <p className="mt-3 text-[17px] font-bold">No tournaments yet</p>
              <p className="mt-1 text-[14px] text-[#8e8496]">Join one from the Games page and your results will show here.</p>
              <button
                type="button"
                onClick={() => navigate('/home/games')}
                className="mt-5 rounded-full bg-[#6e1fa3] px-6 py-3 text-[15px] font-semibold text-white"
              >
                Browse games
              </button>
            </div>
          ) : (
            <>
              {current.length > 0 && <Group title="Live & upcoming" items={current} />}
              {past.length > 0 && <Group title="Past" items={past} />}
            </>
          )}
        </>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[#f5f5f7] px-3.5 py-3">
      <p className="text-[12px] font-medium text-[#8e8496]">{label}</p>
      <p className="text-[20px] font-bold tracking-[-0.01em]">{value}</p>
    </div>
  )
}

function Group({ title, items }: { title: string; items: ActivityItem[] }) {
  const navigate = useNavigate()
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-[13px] font-bold uppercase tracking-[0.06em] text-[#8e8496]">{title}</h2>
      <div className="overflow-hidden rounded-[20px] border border-[#e9e9ec] bg-white">
        {items.map((i, idx) => (
          <button
            key={i.tournament_id}
            type="button"
            onClick={() => navigate(`/home/games/tournament/${i.tournament_id}`)}
            className={`flex w-full items-center gap-3 px-3.5 py-3 text-left hover:bg-[#f5f5f7] sm:px-4 ${idx > 0 ? 'border-t border-[#e9e9ec]' : ''}`}
          >
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[14px] bg-[#2e180a]">
              {i.cover_url && <img src={i.cover_url} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold">{i.title}</p>
              <p className="truncate text-[13px] text-[#8e8496]">
                {i.game_title} · {whenLine(i)}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <StatusPill status={i.status} />
                <span className="text-[12px] text-[#8e8496]">{plural(i.player_count, 'player')}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                <span className="hidden text-right sm:block">
                  <span className="block text-[15px] font-bold tabular-nums">{i.rank ? fmtScore(i.best_score) : '–'}</span>
                  <span className="block text-[12px] text-[#8e8496]">{i.rank ? `${ordinal(i.rank)} place` : 'No score'}</span>
                </span>
                <RankBadge rank={i.rank} />
              </div>
              <span className="text-[12px] text-[#8e8496] sm:hidden">{i.rank ? `${ordinal(i.rank)} · ${fmtScore(i.best_score)}` : 'No score'}</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
