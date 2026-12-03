import {
  AlignJustify,
  Home,
  MessageSquareText,
  MessagesSquare,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../features/auth/useAuthStore.ts'
import { isAdminToken } from '../../features/membership/membershipUtils.ts'
import { useChatStore } from '../../features/chats/useChatStore.ts'
import { useGroupStore } from '../../features/groups/useGroupStore.ts'
import vhennusLogo from '../../assets/vlogosm.png'

const NAV_ITEMS = [
  { route: '/home/feeds', label: 'Feed', icon: Home },
  { route: '/home/chats', label: 'Chat', icon: MessageSquareText },
  { route: '/home/groups', label: 'Groups', icon: MessagesSquare },
  { route: '/wallet', label: 'Wallet', icon: Wallet, disabled: true },
  { route: '/myprofile', label: 'Profile', icon: User },
  { route: '/home/menu', label: 'Menu', icon: AlignJustify },
]

export default function AppSideNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const token = useAuthStore((state) => state.token)
  const isAdmin = isAdminToken(token)
  const unreadTotal = useChatStore((s) => s.unreadTotal)
  const groupUnread = useGroupStore((s) => s.unreadTotal)
  const shellClassName = [
    'sticky top-0 hidden h-screen w-64 shrink-0 flex-col',
    'border-r border-[#eee3f2] bg-white text-[#130b16] lg:flex',
  ].join(' ')

  return (
    <aside className={shellClassName}>
      <button
        type="button"
        onClick={() => navigate('/home/feeds')}
        className="flex items-center gap-3 px-7 pb-8 pt-8 text-left"
        aria-label="Vhennus feed"
      >
        <img src={vhennusLogo} alt="" className="h-[22px] w-auto" />
        <span className="text-[20px] font-medium tracking-[-0.02em]">Vhennus</span>
      </button>

      <nav className="flex-1 space-y-1 px-4">
        {NAV_ITEMS.map(({ route, label, icon: Icon, disabled }) => {
          const isActive =
            location.pathname === route ||
            location.pathname.startsWith(`${route}/`)
          const showBadge =
            (route === '/home/chats' && unreadTotal > 0) ||
            (route === '/home/groups' && groupUnread > 0)
          const badgeCount = route === '/home/chats' ? unreadTotal : groupUnread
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
                'flex w-full items-center gap-3 rounded-full px-4 py-3 text-left text-[15px] transition-colors',
                disabled
                  ? 'cursor-not-allowed opacity-50'
                  : isActive
                    ? 'bg-[#fbf5fc] font-medium text-[#912fb1]'
                    : 'text-[#685a6d] hover:bg-[#fbf5fc] hover:text-[#130b16]',
              ].join(' ')}
            >
              <span className="relative">
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2 : 1.6} />
                {showBadge && (
                  <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-[#af47d2] px-1 text-[11px] font-semibold text-white">
                    {badgeCount > 99 ? '99+' : badgeCount}
                  </span>
                )}
              </span>
              {label}
              {disabled && (
                <span className="ml-auto rounded-full bg-[#fbf5fc] px-2.5 py-0.5 text-[11px] font-medium text-[#af47d2]">
                  Soon
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {isAdmin && (
        <div className="px-4 pb-2">
          <button
            type="button"
            onClick={() => window.open('/admin', '_blank', 'noopener')}
            className="flex w-full items-center gap-3 rounded-full border border-[#eee3f2] px-4 py-3 text-left text-[15px] text-[#912fb1] transition-colors hover:border-[#912fb1]"
          >
            <ShieldCheck className="h-5 w-5" strokeWidth={1.6} />
            Admin
          </button>
        </div>
      )}

      <p className="px-7 py-7 text-[13px] leading-[1.5] text-[#85758a]">
        One digital planet.
        <br />
        Endless possibilities.
      </p>
    </aside>
  )
}
