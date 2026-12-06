import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import Avatar from '../../../Shared/components/Avatar'

interface PersonRowProps {
  name?: string | null
  userName: string
  bio?: string | null
  image?: string | null
  isFriend?: boolean
  onOpen?: () => void
  actions?: ReactNode
  /** Put the actions on their own full-width row (mobile request cards). */
  stackActions?: boolean
}

/** One person in Friends / Requests / Find Friends lists. */
export default function PersonRow({ name, userName, bio, image, isFriend, onOpen, actions, stackActions }: PersonRowProps) {
  return (
    <div className="rounded-[20px] border border-[#e9e9ec] bg-white p-4">
      <div className="flex items-center gap-3.5">
        <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3.5 text-left">
          <Avatar src={image} name={name || userName} size={52} />
          <span className="min-w-0">
            <span className="flex items-center gap-2">
              <span className="truncate text-[16px] font-bold text-[#120a16]">{name || userName}</span>
              {isFriend && (
                <span className="hidden shrink-0 items-center gap-1 rounded-full bg-[#e8f6ef] px-2 py-0.5 text-[11px] font-semibold text-[#1f8a5b] sm:inline-flex">
                  <Check className="h-3 w-3" strokeWidth={3} /> Friends
                </span>
              )}
            </span>
            <span className="block truncate text-[13px] text-[#8e8496]">@{userName}</span>
            {bio && <span className="mt-0.5 block truncate text-[14px] text-[#5e5668]">{bio}</span>}
          </span>
        </button>
        {actions && !stackActions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        {actions && stackActions && <div className="hidden shrink-0 items-center gap-2 sm:flex">{actions}</div>}
      </div>
      {actions && stackActions && <div className="mt-3.5 flex gap-2.5 sm:hidden [&>*]:flex-1">{actions}</div>}
    </div>
  )
}

export const btn = {
  primary:
    'inline-flex items-center justify-center gap-1.5 rounded-full bg-[#6e1fa3] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#5b1a8a] disabled:opacity-60',
  dark: 'inline-flex items-center justify-center gap-1.5 rounded-full bg-[#120a16] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#2b2530] disabled:opacity-60',
  outline:
    'inline-flex items-center justify-center gap-1.5 rounded-full border border-[#e9e9ec] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#120a16] transition-colors hover:border-[#120a16] disabled:opacity-60',
  soft: 'inline-flex items-center justify-center gap-1.5 rounded-full bg-[#f2f2f4] px-4 py-2.5 text-[14px] font-semibold text-[#8e8496]',
  round:
    'grid h-10 w-10 place-items-center rounded-full border border-[#e9e9ec] bg-white text-[#5e5668] transition-colors hover:border-[#120a16] hover:text-[#120a16] disabled:opacity-50',
}
