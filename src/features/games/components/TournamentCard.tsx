import { ChevronRight, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Tournament } from '../api'
import { StatusPill, whenLine } from './gameUi'

export default function TournamentCard({
  t,
  cover,
  onOpen,
}: {
  t: Tournament
  cover?: string
  /** Opens the tournament; defaults to navigating there. The public game page sends signed-out visitors to sign up first. */
  onOpen?: (path: string) => void
}) {
  const navigate = useNavigate()
  const open = onOpen ?? ((path: string) => navigate(path))
  const img = t.banner_url || cover
  return (
    <button
      type="button"
      onClick={() => open(`/home/games/tournament/${t.id}`)}
      className="flex w-full items-center gap-3.5 rounded-[20px] border border-[#e9e9ec] bg-white p-3 text-left transition-colors hover:border-[#120a16]"
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-[#2e180a]">
        {img && <img src={img} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-[15px] font-bold">{t.title}</p>
        </div>
        <p className="mt-0.5 truncate text-[13px] text-[#8e8496]">{whenLine(t)}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <StatusPill status={t.status} />
          <span className="inline-flex items-center gap-1 whitespace-nowrap text-[12px] font-medium text-[#5e5668]">
            <Users className="h-3.5 w-3.5" /> {t.player_count}
            {t.max_players > 0 ? ` / ${t.max_players}` : ''} {t.player_count === 1 && t.max_players === 0 ? 'player' : 'players'}
          </span>
        </div>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-[#8e8496]" />
    </button>
  )
}
