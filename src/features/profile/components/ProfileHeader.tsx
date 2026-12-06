import type { ReactNode } from 'react'
import { CalendarDays, MapPin } from 'lucide-react'
import Avatar from '../../../Shared/components/Avatar'

interface ProfileHeaderProps {
  name?: string | null
  userName?: string | null
  bio?: string | null
  image?: string | null
  location?: string | null
  memberSince?: string | null
  stats: { value: number | string; label: string }[]
  actions?: ReactNode
  note?: ReactNode
  badge?: ReactNode
  emptyBio?: string
}

const DOTS = {
  backgroundImage: 'radial-gradient(#120a16 1.4px, transparent 1.4px)',
  backgroundSize: '22px 22px',
}

function formatMemberSince(iso?: string | null) {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return `Member since ${d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}`
}

/** Cover + overlapping avatar + identity block, shared by My Profile and other users' profiles. */
export default function ProfileHeader({
  name,
  userName,
  bio,
  image,
  location,
  memberSince,
  stats,
  actions,
  note,
  badge,
  emptyBio = 'No bio yet.',
}: ProfileHeaderProps) {
  const since = formatMemberSince(memberSince)
  return (
    <section className="relative overflow-hidden rounded-[24px] border border-[#e9e9ec] bg-white">
      <div className="relative h-[120px] overflow-hidden bg-[#f2f2f4] sm:h-[180px]">
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.08]" style={DOTS} />
        <div aria-hidden="true" className="absolute -right-16 -top-16 h-[220px] w-[220px] rounded-full bg-[#e7e5ea] sm:h-[290px] sm:w-[290px]" />
      </div>

      <div className="absolute left-5 top-[72px] sm:left-7 sm:top-[116px]">
        <span className="hidden sm:block">
          <Avatar src={image} name={name || userName} size={128} ring />
        </span>
        <span className="sm:hidden">
          <Avatar src={image} name={name || userName} size={96} ring />
        </span>
      </div>

      <div className="px-5 pb-6 pt-4 sm:px-7 sm:pt-5">
        <div className="ml-[104px] flex min-h-9 flex-wrap items-center justify-end gap-2 sm:ml-[150px] sm:min-h-11">{actions}</div>
        {note && <div className="mt-1 text-right text-[12px] text-[#8e8496]">{note}</div>}

        <div className="mt-3 sm:mt-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[24px] font-bold tracking-[-0.03em] text-[#120a16] sm:text-[30px]">{name || userName}</h1>
            {badge}
          </div>
          {userName && <p className="text-[15px] text-[#8e8496]">@{userName}</p>}
        </div>

        <p className="mt-3.5 whitespace-pre-line text-[15px] leading-[1.55] text-[#2e2833] sm:text-[16px]">{bio || emptyBio}</p>

        {(location || since) && (
          <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-[#5e5668]">
            {location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#8e8496]" />
                {location}
              </span>
            )}
            {since && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-[#8e8496]" />
                {since}
              </span>
            )}
          </div>
        )}

        <div className="mt-4 flex gap-6 border-t border-[#efeff1] pt-3.5">
          {stats.map((s) => (
            <span key={s.label} className="inline-flex items-baseline gap-1.5">
              <span className="text-[18px] font-bold text-[#120a16]">{s.value}</span>
              <span className="text-[14px] text-[#5e5668]">{s.label}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
