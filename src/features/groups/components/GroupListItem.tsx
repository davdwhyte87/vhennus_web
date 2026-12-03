import { useNavigate } from 'react-router-dom'
import type { MyGroupItem } from '../api'

export default function GroupListItem({
  group,
  unreadCount,
  live = false,
  liveCount = 0,
}: {
  group: MyGroupItem
  unreadCount: number
  live?: boolean
  liveCount?: number
}) {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      onClick={() => navigate(`/home/groups/${group.id}`)}
      className="flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left transition-colors hover:bg-[#fbf5fc]"
    >
      <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[#912fb1]/10 font-serif text-lg text-[#130b16]">
        {group.image ? (
          <img src={group.image} alt={group.name} className="h-full w-full object-cover" />
        ) : (
          group.name.slice(0, 1).toUpperCase()
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-medium text-[#130b16]">{group.name}</p>
          {live && (
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-green-600 px-2 py-0.5 text-[11px] font-bold text-white">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
              LIVE{liveCount > 0 ? ` · ${liveCount}` : ''}
            </span>
          )}
          {group.is_private && (
            <span className="shrink-0 rounded-full bg-[#912fb1]/10 px-2 py-0.5 text-[11px] text-[#685a6d]">
              Private
            </span>
          )}
        </div>
        <p className="truncate text-sm text-[#685a6d]">
          {group.open_topic ? `📌 ${group.open_topic.title}` : (group.last_message?.text ?? group.about ?? 'No messages yet')}
        </p>
        <p className="mt-0.5 text-xs text-[#85758a]">
          {group.member_count} member{group.member_count === 1 ? '' : 's'}
          {group.categories.slice(0, 2).map((c) => ` · ${c}`).join('')}
        </p>
      </div>
      {unreadCount > 0 && (
        <span className="grid h-6 min-w-6 shrink-0 place-items-center rounded-full bg-[#af47d2] px-1.5 text-[12px] font-bold text-white">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </button>
  )
}
