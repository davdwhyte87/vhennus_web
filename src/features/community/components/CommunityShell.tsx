import type { CSSProperties, ReactNode } from 'react'
import { ArrowRight, Ban, Heart, ShieldCheck } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import Logo from '../../../Shared/components/Logo'
import { useAuthStore } from '../../auth/useAuthStore'
import type { CommunityGroup } from '../communityGroups'
import { trackMeta } from '../../../Shared/metaPixel'

declare global {
  interface Window {
    /** X (Twitter) pixel, loaded in index.html. Missing if an ad blocker stopped it. */
    twq?: (...args: unknown[]) => void
  }
}

/** X Ads conversion event "Tapped Join group" (from X Ads Manager > Events Manager). */
const X_JOIN_GROUP_EVENT = 'tw-rmjk8-rmjs9'

function trackJoinGroup() {
  try {
    window.twq?.('event', X_JOIN_GROUP_EVENT, {})
    trackMeta('Lead', { content_name: 'Join community group' })
  } catch {
    /* tracking must never stop the group from opening */
  }
}

/** Public page frame: top bar, content, footer. Works signed in or signed out. */
export default function CommunityShell({ children }: { children: ReactNode }) {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn())
  const navLink = ({ isActive }: { isActive: boolean }) =>
    `text-[15px] ${isActive ? 'font-semibold text-[#120a16]' : 'font-medium text-[#5e5668] hover:text-[#120a16]'}`

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#120a16]">
      <header className="sticky top-0 z-50 border-b border-[#e9e9ec] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 sm:h-[72px] sm:px-8 lg:px-20">
          <Link to="/" aria-label="Vhennus home">
            <Logo size="sm" />
          </Link>
          <nav className="flex items-center gap-2 sm:gap-6" aria-label="Main">
            <NavLink to="/home/games" className={(s) => `hidden md:inline ${navLink(s)}`}>
              Games
            </NavLink>
            <NavLink to="/community" className={(s) => `hidden md:inline ${navLink(s)}`}>
              Community
            </NavLink>
            {isLoggedIn ? (
              <Link
                to="/home/feeds"
                className="rounded-full bg-[#120a16] px-4 py-2 text-[14px] font-semibold text-white hover:bg-[#2b2530]"
              >
                Open app
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-[#e9e9ec] px-4 py-2 text-[14px] font-semibold hover:bg-[#f5f5f7]"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="hidden rounded-full bg-[#120a16] px-4 py-2 text-[14px] font-semibold text-white hover:bg-[#2b2530] sm:inline-block"
                >
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="main">{children}</main>

      <footer className="border-t border-[#e9e9ec]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-5 py-6 text-[14px] sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-8 lg:px-20">
          <span className="text-[#8e8496]">© {new Date().getFullYear()} Vhennus</span>
          <div className="flex gap-5 font-medium text-[#5e5668]">
            <Link to="/" className="hover:text-[#120a16]">Home</Link>
            <Link to="/home/games" className="hover:text-[#120a16]">Games</Link>
            <Link to="/community" className="hover:text-[#120a16]">Community</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

/** Opens the group on its platform in a new tab. Colours come from the group. */
export function JoinButton({
  group,
  label = `Join the ${group.name} group`,
  className = '',
  dark = false,
}: {
  group: CommunityGroup
  label?: string
  className?: string
  /** Ink button instead of the platform colour (used on the cards that list both groups). */
  dark?: boolean
}) {
  const style = {
    '--btn': dark ? '#120a16' : group.buttonColor,
    '--btn-hover': dark ? '#2b2530' : group.buttonHover,
  } as CSSProperties
  return (
    <a
      href={group.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={trackJoinGroup}
      style={style}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[var(--btn)] px-7 py-4 text-[16px] font-semibold text-white transition-colors hover:bg-[var(--btn-hover)] ${className}`}
    >
      {label}
      <ArrowRight size={18} aria-hidden="true" />
      <span className="sr-only"> (opens {group.name})</span>
    </a>
  )
}

const RULES = [
  { icon: Heart, title: 'Be kind', text: 'Respect every player, win or lose.' },
  { icon: Ban, title: 'No spam', text: 'No promotions, chain messages or off-topic links.' },
  { icon: ShieldCheck, title: 'Stay safe', text: 'Admins never ask for passwords or money. Report anyone who does.' },
]

export function HouseRules({ title = 'House rules', variant = 'compact' }: { title?: string; variant?: 'compact' | 'cards' }) {
  if (variant === 'cards') {
    return (
      <section aria-labelledby="rules-title" className="px-5 pt-14 sm:px-8 sm:pt-24">
        <div className="mx-auto max-w-[1040px]">
          <h2 id="rules-title" className="text-center text-[28px] font-light tracking-[-0.03em] sm:text-[36px]">
            {title}
          </h2>
          <ul className="mt-5 grid gap-3 sm:mt-7 sm:grid-cols-3 sm:gap-5">
            {RULES.map(({ icon: Icon, title: t, text }) => (
              <li key={t} className="rounded-[20px] bg-[#f5f5f7] p-6">
                <Icon size={24} className="text-[#6e1fa3]" aria-hidden="true" />
                <p className="mt-3 text-[18px] font-semibold tracking-[-0.01em]">{t}</p>
                <p className="mt-3 text-[15px] leading-normal text-[#5e5668]">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    )
  }
  return (
    <section aria-labelledby="rules-title" className="px-5 pt-12 sm:px-8 sm:pt-24">
      <div className="mx-auto max-w-[1040px]">
        <h2 id="rules-title" className="text-[22px] font-semibold tracking-[-0.02em] sm:text-center sm:text-[26px]">
          {title}
        </h2>
        <ul className="mt-4 grid gap-2.5 sm:mt-5 sm:grid-cols-3 sm:gap-4">
          {RULES.map(({ icon: Icon, title: t, text }) => (
            <li key={t} className="flex gap-3.5 rounded-2xl bg-[#f5f5f7] p-[18px]">
              <Icon size={22} className="mt-0.5 shrink-0 text-[#6e1fa3]" aria-hidden="true" />
              <div>
                <p className="text-[15px] font-semibold">{t}</p>
                <p className="mt-0.5 text-[14px] leading-[1.45] text-[#5e5668]">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
