import Avatar from '../../../Shared/components/Avatar'
import type { Friend } from '../api'

interface Props {
  friends: Friend[]
  onSeeAll?: () => void
  onOpen?: (userName: string) => void
}

export default function FriendsPreview({ friends, onSeeAll, onOpen }: Props) {
  return (
    <div className="rounded-[24px] border border-[#e9e9ec] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-[17px] font-bold tracking-[-0.01em]">Friends</p>
        <span className="text-[14px] text-[#8e8496]">{friends.length}</span>
      </div>
      {friends.length === 0 ? (
        <p className="mt-3 text-[14px] text-[#8e8496]">No friends yet.</p>
      ) : (
        <div className="mt-4 flex flex-col gap-3.5">
          {friends.slice(0, 5).map((f) => (
            <button key={f.user_name} type="button" onClick={() => onOpen?.(f.user_name)} className="flex items-center gap-3 text-left">
              <Avatar src={f.image} name={f.name || f.user_name} size={38} />
              <span className="min-w-0">
                <span className="block truncate text-[14px] font-semibold">{f.name || f.user_name}</span>
                <span className="block truncate text-[12px] text-[#8e8496]">@{f.user_name}</span>
              </span>
            </button>
          ))}
        </div>
      )}
      {onSeeAll && friends.length > 0 && (
        <button type="button" onClick={onSeeAll} className="mt-4 w-full text-center text-[14px] font-semibold text-[#6e1fa3]">
          See all friends
        </button>
      )}
    </div>
  )
}
