import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight, Play, Trophy } from 'lucide-react'
import { getGameAPI, getPublicGameAPI, apiError, type GameDetail } from '../api'
import { Spinner, fmtScore } from '../components/gameUi'
import TournamentCard from '../components/TournamentCard'
import { trackMeta } from '../../../Shared/metaPixel'
import { useAuthStore } from '../../auth/useAuthStore'
import { saveRedirect } from '../../auth/redirect'

/**
 * Public game page: anyone can see the game and its tournaments (it's where the ads land).
 * Playing and joining a tournament need an account, so signed-out visitors go to sign up
 * first and come back to what they tapped.
 */
export default function GameDetailsPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn())
  const goSignedIn = (path: string) => {
    if (isLoggedIn) return navigate(path)
    saveRedirect(path)
    navigate(`/signup?next=${encodeURIComponent(path)}`)
  }
  const [data, setData] = useState<GameDetail | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (slug) trackMeta('ViewContent', { content_ids: [slug], content_type: 'game' })
  }, [slug])
  const [shot, setShot] = useState(0)

  useEffect(() => {
    ;(isLoggedIn ? getGameAPI(slug) : getPublicGameAPI(slug))
      .then((r) => setData(r.data ?? null))
      .catch((e) => setError(apiError(e, 'Could not load this game')))
  }, [slug, isLoggedIn])

  if (error) return <p className="px-4 py-16 text-center text-[#5e5668]">{error}</p>
  if (!data) return <Spinner label="Loading..." />

  const { game, media, tournaments } = data
  const images = media.length ? media.map((m) => m.url) : game.cover_url ? [game.cover_url] : []
  const active = tournaments.filter((t) => t.status === 'LIVE' || t.status === 'UPCOMING')
  const past = tournaments.filter((t) => t.status === 'ENDED')

  return (
    <div className="mx-auto w-full max-w-[960px] px-4 pb-28 pt-4 lg:px-6 lg:pb-12 lg:pt-7">
      <div className="mb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(isLoggedIn ? '/home/games' : '/')}
          aria-label={isLoggedIn ? 'Back to games' : 'Back to home'}
          className="grid h-10 w-10 place-items-center rounded-full border border-[#e9e9ec] bg-white hover:border-[#120a16]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-1.5 text-[14px]">
          <span className="text-[#8e8496]">Games</span>
          <ChevronRight className="h-3.5 w-3.5 text-[#8e8496]" />
          <span className="font-semibold">{game.title}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Gallery + about */}
        <div className="min-w-0">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-[#2e180a]">
            {images[shot] && <img src={images[shot]} alt="" className="h-full w-full object-cover" />}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  onClick={() => setShot(i)}
                  className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 sm:h-20 sm:w-32 ${i === shot ? 'border-[#6e1fa3]' : 'border-transparent'}`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <h2 className="mt-6 text-[18px] font-bold">About this game</h2>
          <p className="mt-2 text-[15px] leading-[1.6] text-[#5e5668]">{game.description}</p>
        </div>

        {/* Title + actions */}
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center gap-3.5">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-[#2e180a]">
              {game.cover_url && <img src={game.cover_url} alt="" className="h-full w-full object-cover" />}
            </div>
            <div>
              <h1 className="text-[24px] font-bold tracking-[-0.02em]">{game.title}</h1>
              {game.genre && (
                <span className="mt-1 inline-block rounded-full bg-[#f2f2f4] px-2 py-0.5 text-[11px] font-semibold text-[#5e5668]">{game.genre}</span>
              )}
            </div>
          </div>

          <div className="rounded-[22px] border border-[#e9e9ec] bg-white p-[18px]">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#f4eefb]">
                <Play className="h-5 w-5 text-[#6e1fa3]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-bold">Play</p>
                <p className="text-[13px] text-[#8e8496]">
                  {!isLoggedIn
                    ? 'Create a free account to play'
                    : data.my_best_practice > 0
                      ? `Your best: ${fmtScore(data.my_best_practice)}`
                      : 'Practise as often as you like'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => goSignedIn(`/play/${game.slug}`)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#6e1fa3] py-3 text-[15px] font-semibold text-white hover:bg-[#5b1a8a]"
            >
              <Play className="h-4 w-4" /> Play now
            </button>
          </div>

          <div className="rounded-[22px] border border-[#e9e9ec] bg-white p-[18px]">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#fff6e5]">
                <Trophy className="h-5 w-5 text-[#b7791f]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-bold">Tournaments</p>
                <p className="text-[13px] text-[#8e8496]">{isLoggedIn ? 'Free to join · best score wins' : 'Free to join with an account · best score wins'}</p>
              </div>
            </div>
            <div className="mt-3.5 flex flex-col gap-2.5">
              {active.length === 0 ? (
                <p className="rounded-2xl bg-[#f5f5f7] px-3.5 py-3 text-[14px] text-[#5e5668]">No tournament right now. Check back soon.</p>
              ) : (
                active.map((t) => <TournamentCard key={t.id} t={t} cover={game.cover_url} onOpen={goSignedIn} />)
              )}
            </div>
          </div>
        </div>
      </div>

      {past.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-[13px] font-bold uppercase tracking-[0.06em] text-[#8e8496]">Past tournaments</h2>
          <div className="grid gap-2.5 md:grid-cols-2">
            {past.map((t) => (
              <TournamentCard key={t.id} t={t} cover={game.cover_url} onOpen={goSignedIn} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
