import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AlertCircle, Loader2, Play, Sparkles, Trophy, X } from 'lucide-react'
import {
  apiError,
  getGameAPI,
  getTournamentAPI,
  startRunAPI,
  submitRunAPI,
  checkpointRunAPI,
  claimBearAPI,
  type Game,
  type SubmitRunResp,
  type TournamentDetail,
} from '../api'
import { fmtScore, ordinal } from '../components/gameUi'
import { trackMetaCustom } from '../../../Shared/metaPixel'

/**
 * Hosts a game build in a full-screen iframe and relays its runs to the server.
 *
 * Game → page messages (window.parent.postMessage):
 *   { type: 'vhennus:ready' }
 *   { type: 'vhennus:menu' }          (main menu showing; a run in progress was abandoned)
 *   { type: 'vhennus:run_started' }
 *   { type: 'vhennus:run_ended', score: number, durationMs?: number }
 *   { type: 'vhennus:checkpoint', seq: number, distance: number, coins: number, state: string }
 *                                    (every ~15 s while playing; forwarded to the server for anti-cheat)
 *   { type: 'vhennus:bear_caught', offerId: string }   (the player caught the blue teddy bear)
 *
 * Page → game messages (frame.contentWindow.postMessage):
 *   { type: 'vhennus:bear', offerId: string, prize: number }  (the server answered a checkpoint with a
 *                                    bear: show it on the track. Only the server decides this.)
 *   { type: 'vhennus:bear_won', prize: number }   (the claim went through)
 *   { type: 'vhennus:bear_lost' }                 (the claim failed: too late, or not this run)
 *
 * Each run gets a single-use token from the server when it starts (a tournament attempt is
 * used at that moment), and the score is sent with that token when it ends. A run that is
 * restarted or abandoned (pause → Restart / Home) is dropped: the next run needs a new token,
 * so restarting can't be used to retry for free.
 *
 * While a run is in progress the page's own controls are hidden, so they never sit on top of
 * the game's pause button; they come back on the menu and Game Over screens.
 */
type ActiveRun = { runId: string; token: string; startedAt: number }
type Blocker = { title: string; body: string }

export default function PlayPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const tournamentId = params.get('t')
  const navigate = useNavigate()

  const [game, setGame] = useState<Game | null>(null)
  const [tour, setTour] = useState<TournamentDetail | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [frameReady, setFrameReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<SubmitRunResp | null>(null)
  const [blocker, setBlocker] = useState<Blocker | null>(null)
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null)
  const [inRun, setInRun] = useState(false)
  /** Prize (naira) if the player caught a blue teddy bear in the run that just ended. */
  const [bearWon, setBearWon] = useState<number | null>(null)
  /** Bear offers from the server, by offer id, with the run they belong to. */
  const bearOffersRef = useRef(new Map<string, ActiveRun>())

  const frameRef = useRef<HTMLIFrameElement>(null)
  const runRef = useRef<ActiveRun | null>(null)
  const startingRef = useRef<Promise<ActiveRun | null> | null>(null)
  /** Bumped whenever a run is dropped, so a late token for an old run is ignored. */
  const runGenRef = useRef(0)
  const trackedStartRef = useRef(false)

  useEffect(() => {
    getGameAPI(slug)
      .then((r) => setGame(r.data?.game ?? null))
      .catch((e) => setLoadError(apiError(e, 'Could not load the game')))
    if (tournamentId) {
      getTournamentAPI(tournamentId)
        .then((r) => {
          setTour(r.data ?? null)
          setAttemptsLeft(r.data?.attempts_left ?? null)
        })
        .catch(() => {})
    }
  }, [slug, tournamentId])

  /** Hands keyboard/touch focus back to the game, so its next tap isn't spent focusing the frame. */
  const focusGame = useCallback(() => {
    requestAnimationFrame(() => {
      const frame = frameRef.current
      if (!frame) return
      frame.focus()
      try {
        frame.contentWindow?.focus()
        ;(frame.contentWindow?.document.querySelector('#unity-canvas') as HTMLElement | null)?.focus()
      } catch {
        // Cross-origin build: focusing the frame itself is the best we can do.
      }
    })
  }, [])

  const exit = useCallback(() => {
    navigate(tournamentId ? `/home/games/tournament/${tournamentId}` : `/home/games/${slug}`, { replace: true })
  }, [navigate, slug, tournamentId])

  const beginRun = useCallback(async (): Promise<ActiveRun | null> => {
    const gen = runGenRef.current
    try {
      const r = await startRunAPI(slug, tournamentId)
      if (!r.data) return null
      const run = { runId: r.data.run_id, token: r.data.run_token, startedAt: Date.now() }
      if (gen === runGenRef.current) runRef.current = run
      if (!trackedStartRef.current) {
        trackedStartRef.current = true
        trackMetaCustom('StartGame', { game: slug, tournament: tournamentId ?? undefined })
      }
      setAttemptsLeft((a) => (a === null ? a : Math.max(0, a - 1)))
      return run
    } catch (e) {
      setBlocker({ title: "This run won't count", body: apiError(e, 'Could not start the run') })
      return null
    }
  }, [slug, tournamentId])

  const dropRun = useCallback(() => {
    runGenRef.current += 1
    runRef.current = null
    startingRef.current = null
  }, [])

  const finishRun = useCallback(
    async (score: number, durationMs?: number) => {
      // The run may still be starting, or the game may not have told us it started.
      let run = runRef.current ?? (startingRef.current ? await startingRef.current : null)
      const hadStart = !!run
      if (!run) run = await beginRun()
      runRef.current = null
      startingRef.current = null
      if (!run) return
      setSaving(true)
      try {
        const measured = Date.now() - run.startedAt
        const r = await submitRunAPI(run.runId, {
          run_token: run.token,
          score: Math.max(0, Math.round(score)),
          duration_ms: hadStart ? Math.round(durationMs ?? measured) : undefined,
        })
        setResult(r.data ?? null)
      } catch (e) {
        setBlocker({ title: 'Score not saved', body: apiError(e, 'Could not save your score') })
      } finally {
        setSaving(false)
      }
    },
    [beginRun],
  )

  // Listen to the game.
  useEffect(() => {
    if (!game) return
    const gameOrigin = new URL(game.build_url, window.location.href).origin
    const toGame = (data: unknown) => frameRef.current?.contentWindow?.postMessage(data, gameOrigin)
    const onMessage = (ev: MessageEvent) => {
      if (ev.source !== frameRef.current?.contentWindow) return
      if (ev.origin !== gameOrigin) return
      const msg = ev.data as {
        type?: string
        score?: number
        durationMs?: number
        seq?: number
        distance?: number
        coins?: number
        state?: string
        offerId?: string
      }
      if (!msg || typeof msg.type !== 'string') return
      if (msg.type === 'vhennus:ready') setFrameReady(true)
      if (msg.type === 'vhennus:menu') {
        // Back on the main menu: any run in progress was abandoned and won't be submitted.
        dropRun()
        setInRun(false)
      }
      if (msg.type === 'vhennus:run_started') {
        setResult(null)
        setBearWon(null)
        setInRun(true)
        // A run that started while another was still open (pause → Restart) is a new attempt.
        if (runRef.current || startingRef.current) dropRun()
        startingRef.current = beginRun()
      }
      if (msg.type === 'vhennus:checkpoint' && typeof msg.seq === 'number' && typeof msg.distance === 'number') {
        const run = runRef.current
        if (run) {
          // Fire and forget: a missed checkpoint is fine, the server allows for gaps.
          checkpointRunAPI(run.runId, {
            run_token: run.token,
            seq: msg.seq,
            distance: msg.distance,
            coins: typeof msg.coins === 'number' ? msg.coins : 0,
            state: typeof msg.state === 'string' ? msg.state : 'running',
          })
            .then((r) => {
              const bear = r.data && typeof r.data === 'object' ? r.data.bear : null
              // Only show it if the player is still in the same run.
              if (bear && runRef.current === run) {
                bearOffersRef.current.set(bear.offer_id, run)
                toGame({ type: 'vhennus:bear', offerId: bear.offer_id, prize: bear.prize })
              }
            })
            .catch(() => {})
        }
      }
      if (msg.type === 'vhennus:bear_caught' && typeof msg.offerId === 'string') {
        const offerId = msg.offerId
        const run = bearOffersRef.current.get(offerId)
        bearOffersRef.current.delete(offerId)
        if (!run) {
          toGame({ type: 'vhennus:bear_lost' })
          return
        }
        claimBearAPI(run.runId, { run_token: run.token, offer_id: offerId })
          .then((r) => {
            if (r.data?.won) {
              setBearWon(r.data.prize)
              toGame({ type: 'vhennus:bear_won', prize: r.data.prize })
            } else {
              toGame({ type: 'vhennus:bear_lost' })
            }
          })
          .catch(() => toGame({ type: 'vhennus:bear_lost' }))
      }
      if (msg.type === 'vhennus:run_ended' && typeof msg.score === 'number') {
        setInRun(false)
        finishRun(msg.score, typeof msg.durationMs === 'number' ? msg.durationMs : undefined)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [game, beginRun, finishRun, dropRun])

  if (loadError) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[#1a0e05] px-6 text-center text-white">
        <div>
          <p className="text-[16px]">{loadError}</p>
          <button type="button" onClick={exit} className="mt-4 rounded-full bg-white px-5 py-2.5 font-semibold text-[#120a16]">
            Go back
          </button>
        </div>
      </div>
    )
  }

  const t = tour?.tournament
  return (
    <div className="fixed inset-0 bg-[#1a0e05]">
      {game ? (
        <iframe
          ref={frameRef}
          src={game.build_url}
          title={game.title}
          allow="autoplay; fullscreen"
          className="h-full w-full border-0"
          onLoad={() => setFrameReady(true)}
        />
      ) : null}

      {!frameReady && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <Loader2 className="h-8 w-8 animate-spin text-white/70" />
        </div>
      )}

      {/* Top bar: hidden during a run so it never covers the game's own pause button */}
      <div
        className={`pointer-events-none absolute left-0 right-0 top-0 flex items-center gap-2 p-3 pt-[max(12px,env(safe-area-inset-top))] transition-opacity duration-200 ${
          inRun ? 'invisible opacity-0' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={exit}
          aria-label="Close game"
          className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full bg-[#120a16]/60 text-white backdrop-blur hover:bg-[#120a16]/80"
        >
          <X className="h-5 w-5" />
        </button>
        {t && (
          <span className="pointer-events-auto inline-flex max-w-[70vw] items-center gap-1.5 truncate rounded-full bg-[#120a16]/60 px-3 py-2 text-[12px] font-semibold text-white backdrop-blur">
            <Trophy className="h-3.5 w-3.5 shrink-0 text-[#f5b52a]" />
            <span className="truncate">{t.title}</span>
            {attemptsLeft !== null && <span className="shrink-0 text-white/70">· {attemptsLeft} left</span>}
          </span>
        )}
      </div>

      {/* Saving */}
      {saving && (
        <div className="absolute inset-x-0 bottom-6 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[14px] font-semibold text-[#120a16] shadow-lg">
            <Loader2 className="h-4 w-4 animate-spin" /> Saving your score...
          </span>
        </div>
      )}

      {/* Result sheet */}
      {result && !saving && (
        <div className="absolute inset-0 flex items-end justify-center bg-[#120a16]/40 p-3 sm:items-center">
          <div className="w-full max-w-[400px] rounded-[28px] bg-white p-6 text-center text-[#120a16]">
            {result.counted ? (
              result.is_new_best ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f6ef] px-3 py-1 text-[12px] font-bold text-[#1f8a5b]">
                  <Sparkles className="h-3.5 w-3.5" /> New best!
                </span>
              ) : (
                <span className="inline-flex rounded-full bg-[#f2f2f4] px-3 py-1 text-[12px] font-bold text-[#5e5668]">Run complete</span>
              )
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fdecea] px-3 py-1 text-[12px] font-bold text-[#d0342a]">
                <AlertCircle className="h-3.5 w-3.5" /> Not counted
              </span>
            )}
            {bearWon !== null && (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#e8f1ff] px-4 py-3 text-left">
                <img src="/games/golden-rush/blue-teddy.png" alt="" className="h-11 w-11 shrink-0 object-contain" />
                <div>
                  <p className="text-[15px] font-bold text-[#1d4fd7]">You caught the blue teddy bear!</p>
                  <p className="mt-0.5 text-[13px] text-[#3b4a6b]">
                    ₦{bearWon.toLocaleString()} is yours. The Vhennus team will send it to you.
                  </p>
                </div>
              </div>
            )}
            <p className="mt-3 text-[13px] font-medium text-[#8e8496]">Score</p>
            <p className="text-[44px] font-bold leading-none tracking-[-0.03em] tabular-nums">{fmtScore(result.score)}</p>
            {!result.counted && <p className="mt-2 text-[14px] text-[#5e5668]">{result.message}</p>}
            {result.counted && (
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[#f5f5f7] px-3 py-3">
                  <p className="text-[12px] text-[#8e8496]">Your best</p>
                  <p className="text-[18px] font-bold tabular-nums">{fmtScore(result.best_score)}</p>
                </div>
                <div className="rounded-2xl bg-[#f5f5f7] px-3 py-3">
                  <p className="text-[12px] text-[#8e8496]">{tournamentId ? 'Your rank' : 'Mode'}</p>
                  <p className="text-[18px] font-bold">{tournamentId ? (result.rank ? ordinal(result.rank) : '–') : 'Practice'}</p>
                </div>
              </div>
            )}
            <div className="mt-5 flex flex-col gap-2">
              {(!tournamentId || attemptsLeft === null || attemptsLeft > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setResult(null)
                    focusGame()
                  }}
                  className="flex items-center justify-center gap-2 rounded-full bg-[#6e1fa3] py-3.5 text-[15px] font-semibold text-white hover:bg-[#5b1a8a]"
                >
                  <Play className="h-4 w-4" /> Play again
                  {tournamentId && attemptsLeft !== null && <span className="font-normal text-white/80">({attemptsLeft} left)</span>}
                </button>
              )}
              <button
                type="button"
                onClick={exit}
                className="rounded-full border border-[#e9e9ec] py-3.5 text-[15px] font-semibold hover:border-[#120a16]"
              >
                {tournamentId ? 'See leaderboard' : 'Done'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Blocker: run can't start or save */}
      {blocker && (
        <div className="absolute inset-0 grid place-items-center bg-[#120a16]/70 p-4">
          <div className="w-full max-w-[380px] rounded-[28px] bg-white p-6 text-center text-[#120a16]">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#fdecea]">
              <AlertCircle className="h-6 w-6 text-[#d0342a]" />
            </div>
            <p className="mt-3 text-[18px] font-bold">{blocker.title}</p>
            <p className="mt-1 text-[14px] text-[#5e5668]">{blocker.body}</p>
            <div className="mt-5 flex flex-col gap-2">
              <button type="button" onClick={exit} className="rounded-full bg-[#6e1fa3] py-3.5 font-semibold text-white">
                {tournamentId ? 'Back to tournament' : 'Back to game'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBlocker(null)
                  focusGame()
                }}
                className="rounded-full border border-[#e9e9ec] py-3.5 font-semibold"
              >
                Keep playing for fun
              </button>
            </div>
          </div>
        </div>
      )}

      {import.meta.env.DEV && <DevRunTester frameRef={frameRef} />}
    </div>
  )
}

/** Local development only: fakes the game's messages so the flow can be tested without a build. */
function DevRunTester({ frameRef }: { frameRef: React.RefObject<HTMLIFrameElement | null> }) {
  const send = (data: unknown) => {
    const w = frameRef.current?.contentWindow
    if (!w) return
    // Post from inside the frame so source and origin match a real game message.
    ;(w as Window & { eval: (s: string) => void }).eval(`window.parent.postMessage(${JSON.stringify(data)}, '*')`)
  }
  return (
    <div className="absolute bottom-3 right-3 flex gap-1.5 rounded-full bg-white/90 p-1.5 text-[11px] font-semibold text-[#120a16] shadow">
      <span className="px-1.5 py-1 text-[#8e8496]">DEV</span>
      <button type="button" className="rounded-full bg-[#f2f2f4] px-2.5 py-1" onClick={() => send({ type: 'vhennus:run_started' })}>
        start
      </button>
      <button
        type="button"
        className="rounded-full bg-[#f2f2f4] px-2.5 py-1"
        onClick={() => send({ type: 'vhennus:run_ended', score: Math.floor(500 + Math.random() * 3000) })}
      >
        end
      </button>
    </div>
  )
}
