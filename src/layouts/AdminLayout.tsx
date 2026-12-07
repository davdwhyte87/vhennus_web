import { useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  ClipboardList,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  MessagesSquare,
  Users,
  X, Trophy } from 'lucide-react'
import { useAuthStore } from '../features/auth/useAuthStore.ts'
import { isAdminToken } from '../features/membership/membershipUtils.ts'

interface NavChild {
  route: string
  label: string
}

interface NavEntry {
  route: string
  label: string
  icon: typeof Home
  children?: NavChild[]
}

const NAV_ITEMS: NavEntry[] = [
  { route: '/admin', label: 'Home', icon: Home },
  { route: '/admin/notifications', label: 'Notifications', icon: Bell },
  { route: '/admin/requests', label: 'Membership Requests', icon: ClipboardList },
  { route: '/admin/questions', label: 'Questions', icon: HelpCircle },
  { route: '/admin/tournaments', label: 'Tournaments', icon: Trophy },
  {
    route: '/admin/groups',
    label: 'Groups',
    icon: MessagesSquare,
    children: [
      { route: '/admin/groups', label: 'View groups' },
      { route: '/admin/groups/categories', label: 'Categories' },
    ],
  },
  {
    route: '/admin/users',
    label: 'Users',
    icon: Users,
    children: [
      { route: '/admin/users', label: 'View users' },
      { route: '/admin/users/search-settings', label: 'Search settings' },
    ],
  },
]

function isEntryActive(pathname: string, route: string) {
  return route === '/admin'
    ? pathname === route
    : pathname === route || pathname.startsWith(`${route}/`)
}

const AdminLayout: React.FC = () => {
  const navigate = useNavigate()
  const token = useAuthStore((state) => state.token)
  const [menuOpen, setMenuOpen] = useState(false)

  if (!isAdminToken(token)) {
    return <Navigate to="/home/feeds" replace />
  }

  const go = (route: string) => {
    setMenuOpen(false)
    navigate(route)
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#120a16]">
      <div className="flex min-h-screen w-full">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-[#e9e9ec] bg-[radial-gradient(120%_70%_at_50%_120%,#4a1470_0%,#2b2530_55%,#160a1a_100%)] text-[#ffffff] lg:flex">
          <div className="px-6 pb-6 pt-8">
            <p className="font-medium text-[13px] text-[#f2f2f4]">
              Vhennus Admin
            </p>
            <p className="mt-1 font-serif text-2xl tracking-tight">
              Dashboard
            </p>
          </div>

          <nav className="flex-1 space-y-1 px-3">
            {NAV_ITEMS.map((entry) => (
              <AdminNavItem key={entry.route + entry.label} entry={entry} onNavigate={(r) => navigate(r)} />
            ))}
          </nav>

          <button
            type="button"
            onClick={() => navigate('/logout')}
            className="mx-3 mb-6 flex items-center gap-3 rounded-full px-4 py-3 text-left text-[15px] text-[#e9e9ec] transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </aside>

        <div className="min-w-0 flex-1">
          <nav className="sticky top-0 z-40 border-b border-[#e9e9ec] bg-[#6e1fa3] text-[#ffffff] lg:hidden">
            <div className="flex items-center gap-2 px-2 py-3">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setMenuOpen(true)}
                className="grid place-items-center p-2 text-[#ffffff] hover:text-[#f2f2f4]"
              >
                <Menu className="h-6 w-6" />
              </button>
              <p className="font-medium text-[13px] text-[#f2f2f4]">
                Vhennus Admin
              </p>
            </div>
          </nav>
          {menuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div
                className="absolute inset-0 bg-black/50"
                onClick={() => setMenuOpen(false)}
              />
              <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-[#6e1fa3] text-[#ffffff]">
                <div className="flex items-center justify-between px-4 pb-4 pt-5">
                  <p className="font-medium text-[13px] text-[#f2f2f4]">
                    Vhennus Admin
                  </p>
                  <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMenuOpen(false)}
                    className="grid place-items-center p-2 text-[#ffffff] hover:text-[#f2f2f4]"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <nav className="flex-1 space-y-1 px-3">
                {NAV_ITEMS.map((entry) => (
                  <AdminNavItem key={entry.route + entry.label} entry={entry} onNavigate={go} />
                ))}
                </nav>
                <button
                  type="button"
                  onClick={() => go('/logout')}
                  className="mx-3 mb-6 flex items-center gap-3 rounded-full px-4 py-3 text-left text-[15px] text-[#e9e9ec] transition-colors hover:bg-white/10 hover:text-white"
                >
                  <LogOut className="h-5 w-5" />
                  Logout
                </button>
              </aside>
            </div>
          )}
          <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-6 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

function AdminNavItem({ entry, onNavigate }: { entry: NavEntry; onNavigate: (route: string) => void }) {
  const location = useLocation()
  // null = auto (expand when a child route is active); otherwise the user's explicit choice wins.
  const [manualOpen, setManualOpen] = useState<boolean | null>(null)
  const { route, label, icon: Icon, children } = entry
  const active = isEntryActive(location.pathname, route)
  const expanded = manualOpen ?? active

  const baseClass = [
    'flex w-full items-center gap-3 rounded-full px-4 py-3 text-left text-[15px] transition-colors',
    active
      ? 'bg-white font-medium text-[#6e1fa3]'
      : 'text-[#e9e9ec] hover:bg-white/10 hover:text-white',
  ].join(' ')

  if (!children || children.length === 0) {
    return (
      <button type="button" onClick={() => onNavigate(route)} className={baseClass}>
        <Icon className="h-5 w-5" />
        {label}
      </button>
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          const next = !expanded
          setManualOpen(next)
          // Opening from elsewhere also lands on the parent page; closing never navigates away.
          if (next && !active) onNavigate(route)
        }}
        aria-expanded={expanded}
        className={baseClass}
      >
        <Icon className="h-5 w-5" />
        <span className="flex-1">{label}</span>
        <ChevronDown className={['h-4 w-4 transition-transform', expanded ? 'rotate-180' : ''].join(' ')} />
      </button>
      {expanded && (
        <div className="ml-9 space-y-0.5 border-l border-white/15 py-1 pl-3">
          {children.map((child) => {
            const childActive = location.pathname === child.route
            return (
              <button
                key={child.route}
                type="button"
                onClick={() => onNavigate(child.route)}
                className={[
                  'block w-full px-2 py-2 text-left text-sm transition-colors',
                  childActive ? 'font-semibold text-[#f2f2f4]' : 'text-[#e9e9ec] hover:text-white',
                ].join(' ')}
              >
                {child.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default AdminLayout
