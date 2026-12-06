import { useNavigate } from 'react-router-dom'
import type { MyGroupItem } from '../api'
import Avatar from '../../../Shared/components/Avatar'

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
      className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left transition-colors hover:bg-[#f5f5f7]"
    >
      <Avatar src={group.image} name={group.name} size={52} className="!rounded-[16px]" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-[15px] font-semibold text-[#120a16]">{group.name}</p>
          {live && (
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#1f8a5b] px-2 py-0.5 text-[11px] font-bold text-white">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
              LIVE{liveCount > 0 ? ` · ${liveCount}` : ''}
            </span>
          )}
          {group.is_private && (
            <span className="shrink-0 rounded-full bg-[#f2f2f4] px-2 py-0.5 text-[11px] font-semibold text-[#5e5668]">
              Private
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-[14px] text-[#5e5668]">
          {group.open_topic ? `📌 ${group.open_topic.title}` : (group.last_message?.text ?? group.about ?? 'No messages yet')}
        </p>
        <p className="mt-0.5 text-xs text-[#8e8496]">
          {group.member_count} member{group.member_count === 1 ? '' : 's'}
          {group.categories.slice(0, 2).map((c) => ` · ${c}`).join('')}
        </p>
      </div>
      {unreadCount > 0 && (
        <span className="grid h-6 min-w-6 shrink-0 place-items-center rounded-full bg-[#6e1fa3] px-1.5 text-[12px] font-bold text-white">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </button>
  )
}
