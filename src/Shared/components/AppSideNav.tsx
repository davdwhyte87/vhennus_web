import {
  AlignJustify,
  Home,
  MessageSquareText,
  MessagesSquare,
  Plus,
  ShieldCheck,
  User,
  Wallet, Gamepad2 } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../features/auth/useAuthStore.ts'
import { isAdminToken } from '../../features/membership/membershipUtils.ts'
import { useChatStore } from '../../features/chats/useChatStore.ts'
import { useGroupStore } from '../../features/groups/useGroupStore.ts'
import Logo from './Logo.tsx'
import Avatar from './Avatar.tsx'
import { useMySummary } from '../useMySummary.ts'

const NAV_ITEMS = [
  { route: '/home/feeds', label: 'Feed', icon: Home },
  { route: '/home/chats', label: 'Chat', icon: MessageSquareText },
  { route: '/home/groups', label: 'Groups', icon: MessagesSquare },
  { route: '/home/games', label: 'Games', icon: Gamepad2 },
  { route: '/wallet', label: 'Wallet', icon: Wallet, disabled: true },
  { route: '/myprofile', label: 'Profile', icon: User },
  { route: '/home/menu', label: 'Menu', icon: AlignJustify },
]

/** Desktop sidebar. Sticky at full viewport height: only the page content scrolls. */
export default function AppSideNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const token = useAuthStore((state) => state.token)
  const isAdmin = isAdminToken(token)
  const unreadTotal = useChatStore((s) => s.unreadTotal)
  const groupUnread = useGroupStore((s) => s.unreadTotal)
  const me = useMySummary()

  const isActive = (route: string) =>
    location.pathname === route ||
    location.pathname.startsWith(`${route}/`) ||
    (route === '/home/chats' && location.pathname.startsWith('/chat/')) ||
    (route === '/myprofile' &&
      ['/editprofile', '/my_friends', '/my_friend_requests', '/find_friends'].some((p) =>
        location.pathname.startsWith(p),
      ))

  return (
    <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col justify-between border-r border-[#e9e9ec] bg-white px-6 py-7 text-[#120a16] lg:flex">
      <div className="flex flex-col gap-7">
        <button
          type="button"
          onClick={() => navigate('/home/feeds')}
          className="flex items-center text-left"
          aria-label="Vhennus feed"
        >
          <Logo />
        </button>

        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ route, label, icon: Icon, disabled }) => {
            const active = isActive(route)
            const badgeCount = route === '/home/chats' ? unreadTotal : route === '/home/groups' ? groupUnread : 0
            return (
              <button
                key={route}
                type="button"
                onClick={() => {
                  if (!disabled) navigate(route)
                }}
                disabled={disabled}
                title={disabled ? 'Coming soon' : label}
                className={[
                  'flex w-full items-center gap-3.5 rounded-[14px] px-3.5 py-3 text-left text-[16px] transition-colors',
                  disabled
                    ? 'cursor-not-allowed text-[#b5adbc]'
                    : active
                      ? 'bg-[#f2f2f4] font-bold text-[#120a16]'
                      : 'font-medium text-[#120a16] hover:bg-[#f5f5f7]',
                ].join(' ')}
              >
                <Icon
                  className={['h-[22px] w-[22px]', active ? 'text-[#6e1fa3]' : disabled ? '' : 'text-[#5e5668]'].join(' ')}
                  strokeWidth={2}
                />
                <span className="flex-1">{label}</span>
                {badgeCount > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#6e1fa3] px-1.5 text-[11px] font-bold text-white">
                    {badgeCount > 99 ? '99+' : badgeCount}
                  </span>
                )}
                {disabled && (
                  <span className="rounded-full bg-[#f2f2f4] px-2 py-0.5 text-[11px] font-semibold text-[#120a16]">
                    Soon
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <button
          type="button"
          onClick={() => navigate('/home/feeds/create-post')}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#6e1fa3] px-5 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#5b1a8a]"
        >
          Create post <Plus className="h-4 w-4" />
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() => window.open('/admin', '_blank', 'noopener')}
            className="flex w-full items-center gap-3 rounded-[14px] border border-[#e9e9ec] px-3.5 py-3 text-left text-[15px] font-medium text-[#120a16] transition-colors hover:border-[#120a16]"
          >
            <ShieldCheck className="h-5 w-5 text-[#5e5668]" strokeWidth={2} />
            Admin
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => navigate('/myprofile')}
        className="flex items-center gap-3 rounded-2xl bg-[#f5f5f7] p-3 text-left transition-colors hover:bg-[#eeeef1]"
      >
        <Avatar src={me.image} name={me.name || me.userName} size={40} />
        <span className="min-w-0">
          <span className="block truncate text-[14px] font-bold">{me.name || me.userName}</span>
          <span className="block truncate text-[13px] text-[#8e8496]">@{me.userName}</span>
        </span>
      </button>
    </aside>
  )
}
