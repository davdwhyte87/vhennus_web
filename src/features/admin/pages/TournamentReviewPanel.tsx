import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, CircleHelp, Loader2, ScrollText, X } from 'lucide-react'
import {
  adminRunDetailAPI,
  adminTournamentReviewAPI,
  apiError,
  type ReviewRow,
  type RunDetail,
} from '../../games/api.ts'
import { fmtScore } from '../../games/components/gameUi.tsx'

/** 2723000 → "45m 23s", 61000 → "1m 01s", 9000 → "9s" */
const fmtDuration = (ms: number | null | undefined) => {
  if (ms === null || ms === undefined) return '—'
  const s = Math.max(0, Math.round(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`
  if (m > 0) return `${m}m ${String(sec).padStart(2, '0')}s`
  return `${sec}s`
}

const mmss = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Fastest the runner ever moves (Lightning Dash), m/s. Faster than this between checkpoints is impossible. */
const DASH_SPEED = 34

type Verdict = 'flagged' | 'untracked' | 'ok'

const verdictOf = (r: ReviewRow): Verdict => {
  if (r.review_flag || r.too_fast) return 'flagged'
  if (!r.run_id) return 'untracked'
  return 'ok'
}

function VerdictPill({ v }: { v: Verdict }) {
  if (v === 'flagged')
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#fdecea] px-2.5 py-1 text-[12px] font-semibold text-[#b3261e]">
        <AlertTriangle className="h-3.5 w-3.5" /> Flagged
      </span>
    )
  if (v === 'untracked')
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#f2f2f4] px-2.5 py-1 text-[12px] font-semibold text-[#5e5668]">
        <CircleHelp className="h-3.5 w-3.5" /> No run data
      </span>
    )
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5ec] px-2.5 py-1 text-[12px] font-semibold text-[#1e7a3c]">
      <CheckCircle2 className="h-3.5 w-3.5" /> Looks fine
    </span>
  )
}

/**
 * Admin anti-cheat review for one tournament: the top places, whether each best run was
 * flagged and why, and each run's checkpoint log. Flagged scores still count; admins decide.
 */
export default function TournamentReviewPanel({ tournamentId }: { tournamentId: string }) {
  const [rows, setRows] = useState<ReviewRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [openRun, setOpenRun] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    setRows(null)
    setError(null)
    adminTournamentReviewAPI(tournamentId, 10)
      .then((r) => alive && setRows(r.data ?? []))
      .catch((e) => alive && setError(apiError(e, 'Could not load the review')))
    return () => {
      alive = false
    }
  }, [tournamentId])

  if (error) return <p className="px-4 py-3 text-[14px] text-[#b3261e]">{error}</p>
  if (!rows)
    return (
      <div className="flex items-center gap-2 px-4 py-4 text-[14px] text-[#5e5668]">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading review…
      </div>
    )
  if (rows.length === 0) return <p className="px-4 py-3 text-[14px] text-[#5e5668]">No scores yet.</p>

  return (
    <div className="bg-[#faf9fb] px-4 py-3">
      <p className="mb-2 text-[12px] text-[#8e8496]">
        Top {rows.length}. Flagged scores still count until you act on them. “Run took” is measured by the server and “Game
        clock” is what the game reported; they should match. Top speed is 26 m/s, so a higher average is impossible.
        “Fastest possible” is the shortest time the game allows for that score.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-[13px]">
          <thead className="text-[12px] text-[#8e8496]">
            <tr>
              <th className="py-2 pr-3 font-semibold">#</th>
              <th className="py-2 pr-3 font-semibold">Player</th>
              <th className="py-2 pr-3 font-semibold">Score</th>
              <th className="py-2 pr-3 font-semibold">Run took</th>
              <th className="py-2 pr-3 font-semibold">Game clock</th>
              <th className="py-2 pr-3 font-semibold">Avg speed</th>
              <th className="py-2 pr-3 font-semibold">Fastest possible</th>
              <th className="py-2 pr-3 font-semibold">Checkpoints</th>
              <th className="py-2 pr-3 font-semibold">Status</th>
              <th className="py-2 font-semibold" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const v = verdictOf(r)
              // Both clocks measure real time from the run's start, so they should agree.
              const clockOff =
                r.took_ms != null && r.game_ms != null && Math.abs(r.game_ms - r.took_ms) > Math.max(60_000, r.took_ms * 0.05)
              const avg = r.took_ms ? r.best_score / (r.took_ms / 1000) : null
              return (
                <tr key={r.user_name} className={`border-t border-[#e9e9ec] align-top ${r.rank <= 3 ? 'font-medium' : ''}`}>
                  <td className="py-2.5 pr-3">{r.rank}</td>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold">{r.name || r.user_name}</p>
                    <p className="text-[12px] text-[#8e8496]">@{r.user_name} · {r.attempts_used} attempts</p>
                  </td>
                  <td className="py-2.5 pr-3 font-semibold">{fmtScore(r.best_score)}</td>
                  <td className={`py-2.5 pr-3 ${r.too_fast ? 'font-semibold text-[#b3261e]' : ''}`}>{fmtDuration(r.took_ms)}</td>
                  <td className={`py-2.5 pr-3 ${clockOff ? 'font-semibold text-[#b3261e]' : ''}`}>
                    {r.run_id ? (r.game_ms != null ? fmtDuration(r.game_ms) : 'not reported') : '—'}
                  </td>
                  <td className={`py-2.5 pr-3 ${avg !== null && avg > 26 ? 'font-semibold text-[#b3261e]' : ''}`}>
                    {avg !== null ? `${avg.toFixed(1)} m/s` : '—'}
                  </td>
                  <td className="py-2.5 pr-3 text-[#5e5668]">{fmtDuration(r.fastest_possible_ms)}</td>
                  <td className="py-2.5 pr-3">{r.checkpoints ?? '—'}</td>
                  <td className="py-2.5 pr-3">
                    <VerdictPill v={v} />
                    {(r.review_flag || r.too_fast) && (
                      <p className="mt-1 max-w-[260px] text-[12px] text-[#b3261e]">
                        {r.review_flag ?? 'Run was faster than the game allows'}
                      </p>
                    )}
                    {r.flagged_runs > 0 && (
                      <p className="mt-0.5 text-[12px] text-[#8e8496]">
                        {r.flagged_runs} flagged {r.flagged_runs === 1 ? 'run' : 'runs'} in this tournament
                      </p>
                    )}
                  </td>
                  <td className="py-2.5">
                    {r.run_id && (
                      <button
                        type="button"
                        onClick={() => setOpenRun(r.run_id ?? null)}
                        className="flex items-center gap-1 rounded-full border border-[#e9e9ec] bg-white px-3 py-1.5 text-[12px] font-semibold"
                      >
                        <ScrollText className="h-3.5 w-3.5" /> Run log
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {openRun && <RunLogModal runId={openRun} onClose={() => setOpenRun(null)} />}
    </div>
  )
}

function RunLogModal({ runId, onClose }: { runId: string; onClose: () => void }) {
  const [run, setRun] = useState<RunDetail | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    adminRunDetailAPI(runId)
      .then((r) => alive && setRun(r.data ?? null))
      .catch((e) => alive && setError(apiError(e, 'Could not load the run')))
    return () => {
      alive = false
    }
  }, [runId])

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#120a16]/60 p-4" onClick={onClose}>
      <div
        className="flex max-h-[85vh] w-full max-w-[760px] flex-col overflow-hidden rounded-[24px] bg-white text-[#120a16]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#e9e9ec] p-5">
          <div>
            <p className="text-[17px] font-bold">Run log{run ? ` · @${run.user_name}` : ''}</p>
            {run && (
              <p className="mt-1 text-[13px] text-[#5e5668]">
                Score {fmtScore(run.score ?? 0)} · took {fmtDuration(run.took_ms)} (fastest possible{' '}
                {fmtDuration(run.fastest_possible_ms)}) · game says {fmtDuration(run.duration_ms)} · {run.checkpoints} checkpoints
              </p>
            )}
            {run?.review_flag && <p className="mt-1 text-[13px] font-semibold text-[#b3261e]">{run.review_flag}</p>}
            {run && !run.review_flag && run.too_fast && (
              <p className="mt-1 text-[13px] font-semibold text-[#b3261e]">Run was faster than the game allows</p>
            )}
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 hover:bg-[#f2f2f4]" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-auto p-5">
          {error && <p className="text-[14px] text-[#b3261e]">{error}</p>}
          {!error && !run && (
            <div className="flex items-center gap-2 text-[14px] text-[#5e5668]">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading…
            </div>
          )}
          {run && run.log.length === 0 && (
            <p className="text-[14px] text-[#5e5668]">
              No checkpoints were received for this run (an older game version, or the run started before checkpoints were added).
            </p>
          )}
          {run && run.log.length > 0 && (
            <table className="w-full text-left text-[13px]">
              <thead className="text-[12px] text-[#8e8496]">
                <tr>
                  <th className="py-1.5 pr-3 font-semibold">#</th>
                  <th className="py-1.5 pr-3 font-semibold">Time</th>
                  <th className="py-1.5 pr-3 font-semibold">Distance</th>
                  <th className="py-1.5 pr-3 font-semibold">Gained</th>
                  <th className="py-1.5 pr-3 font-semibold">Speed</th>
                  <th className="py-1.5 pr-3 font-semibold">Coins</th>
                  <th className="py-1.5 pr-3 font-semibold">State</th>
                  <th className="py-1.5 font-semibold">Note</th>
                </tr>
              </thead>
              <tbody>
                {run.log.map((e, i) => {
                  const prev = i > 0 ? run.log[i - 1] : { at_ms: 0, distance: 0 }
                  const gained = e.distance - prev.distance
                  const secs = (e.at_ms - prev.at_ms) / 1000
                  const speed = secs > 0 ? gained / secs : 0
                  const impossible = speed > DASH_SPEED * 1.1
                  return (
                    <tr key={i} className={`border-t border-[#e9e9ec] ${e.note ? 'bg-[#fdecea]' : ''}`}>
                      <td className="py-1.5 pr-3">{e.seq}</td>
                      <td className="py-1.5 pr-3">{mmss(e.at_ms)}</td>
                      <td className="py-1.5 pr-3">{fmtScore(Math.round(e.distance))}</td>
                      <td className="py-1.5 pr-3">{gained >= 0 ? '+' : ''}{fmtScore(Math.round(gained))}</td>
                      <td className={`py-1.5 pr-3 ${impossible ? 'font-semibold text-[#b3261e]' : ''}`}>{speed.toFixed(1)} m/s</td>
                      <td className="py-1.5 pr-3">{e.coins}</td>
                      <td className="py-1.5 pr-3">{e.state}</td>
                      <td className="py-1.5 text-[#b3261e]">{e.note ?? ''}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
          {run && run.log.length > 0 && (
            <p className="mt-3 text-[12px] text-[#8e8496]">
              Normal speeds are 9–26 m/s, up to {DASH_SPEED} m/s during a Lightning Dash. While paused or on the Save Me screen
              the distance shouldn’t change.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
