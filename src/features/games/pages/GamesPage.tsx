import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Gamepad2, History, Play, Trophy } from 'lucide-react'
import { listGamesAPI, apiError, type GameListItem } from '../api'
import { Spinner } from '../components/gameUi'

export default function GamesPage() {
  const navigate = useNavigate()
  const [games, setGames] = useState<GameListItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    listGamesAPI()
      .then((r) => setGames(r.data ?? []))
      .catch((e) => setError(apiError(e, 'Could not load games')))
  }, [])

  return (
    <div className="mx-auto w-full max-w-[960px] px-4 pb-28 pt-5 lg:px-6 lg:pb-12 lg:pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#8e8496]">Play &amp; connect</p>
          <h1 className="text-[26px] font-bold tracking-[-0.03em] lg:text-[30px]">Vhennus Games</h1>
          <p className="mt-1 max-w-xl text-[15px] text-[#5e5668]">Play on your own, or join a free tournament and climb the leaderboard.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/home/games/activity')}
          className="flex h-11 items-center gap-2 self-start rounded-full border border-[#e9e9ec] bg-white px-4 text-[14px] font-semibold hover:border-[#120a16] sm:self-auto"
        >
          <History className="h-[18px] w-[18px]" /> My activity
        </button>
      </div>

      {error ? (
        <p className="mt-10 text-center text-[#5e5668]">{error}</p>
      ) : games === null ? (
        <Spinner label="Loading games..." />
      ) : games.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-center">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-[#f5f5f7]">
            <Gamepad2 className="h-8 w-8 text-[#6e1fa3]" />
          </div>
          <p className="mt-3 font-bold">No games yet</p>
        </div>
      ) : (
        <>
          <div className="mb-3 mt-7 flex items-center">
            <h2 className="text-[18px] font-bold">All games</h2>
            <span className="ml-auto text-[13px] text-[#8e8496]">
              {games.length} {games.length === 1 ? 'game' : 'games'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {games.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => navigate(`/home/games/${g.slug}`)}
                className="group flex flex-col overflow-hidden rounded-[22px] border border-[#e9e9ec] bg-white text-left transition-colors hover:border-[#120a16]"
              >
                <div className="relative aspect-[4/3] w-full bg-[#2e180a]">
                  {g.cover_url && <img src={g.cover_url} alt="" className="h-full w-full object-cover" />}
                  {g.live_tournament && (
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[11px] font-bold text-[#120a16]">
                      <Trophy className="h-3 w-3 text-[#b7791f]" /> Tournament live
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2.5 p-3.5 sm:p-4">
                  <div>
                    <p className="text-[16px] font-bold tracking-[-0.01em]">{g.title}</p>
                    {g.genre && (
                      <span className="mt-1.5 inline-block rounded-full bg-[#f2f2f4] px-2 py-0.5 text-[11px] font-semibold text-[#5e5668]">{g.genre}</span>
                    )}
                  </div>
                  <span className="mt-auto flex items-center justify-center gap-1.5 rounded-full bg-[#f2f2f4] py-2.5 text-[14px] font-semibold group-hover:bg-[#e9e9ec]">
                    <Play className="h-3.5 w-3.5" /> Play
                  </span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
