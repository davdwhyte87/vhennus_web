import {
  BarChart,
  Bell,
  Bitcoin,
  Check,
  ChevronRight,
  CreditCard,
  Gamepad2,
  HelpCircle,
  Lock,
  LogOut,
  Medal,
  Settings,
  Shield,
  Smartphone,
  User,
  Users,
  Wallet,
} from 'lucide-react'
import type React from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import Avatar from '../../../Shared/components/Avatar.tsx'
import { useMySummary } from '../../../Shared/useMySummary.ts'
import {
  isPwaInstalled,
  notificationPermission,
  promptPwaInstall,
  requestNotificationPermission,
  usePwaInstall,
} from '../../../Shared/pwaInstall.ts'
import { ensurePushToken } from '../../../Shared/firebase.ts'
import { registerPushToken } from '../../notifications/api.ts'

type IconType = React.ForwardRefExoticComponent<Omit<React.SVGProps<SVGSVGElement>, 'ref'>>

const MenuPage: React.FC = () => {
  const navigate = useNavigate()
  const me = useMySummary()

  return (
    <div className="mx-auto min-h-screen w-full max-w-[760px] px-4 pb-28 pt-5 lg:px-6 lg:pb-10 lg:pt-7">
      <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#8e8496]">Account &amp; app</p>
      <h1 className="text-[26px] font-bold tracking-[-0.03em] lg:text-[30px]">Menu</h1>

      {/* profile summary */}
      <button
        type="button"
        onClick={() => navigate('/myprofile')}
        className="mt-5 flex w-full items-center gap-4 rounded-[24px] border border-[#e9e9ec] bg-white p-4 text-left transition-colors hover:border-[#120a16] sm:p-5"
      >
        <Avatar src={me?.image} name={me?.name || me?.userName || 'You'} size={56} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[17px] font-bold">{me?.name || me?.userName || 'Your profile'}</span>
          <span className="block truncate text-[14px] text-[#8e8496]">{me?.userName ? `@${me.userName} · ` : ''}View and edit profile</span>
        </span>
        <ChevronRight className="h-5 w-5 text-[#8e8496]" />
      </button>

      <Section title="Your account">
        <Tile text="Wallet" icon={Wallet} page="/wallet" description="Manage your balance" disabled disabledReason="Coming soon" />
        <Tile text="Profile" icon={User} page="/myprofile" description="Edit your profile" />
        <Tile text="Membership" icon={Medal} page="/home/membership" description="Become a member" />
        <Tile text="Games" icon={Gamepad2} page="/home/games" description="Play and join tournaments" />
        <Tile text="Earnings" icon={Bitcoin} page="/earnings" description="View your income" disabled disabledReason="Coming to web soon" />
        <Tile text="Friends" icon={Users} page="/friends" description="Manage connections" disabled disabledReason="Coming soon" />
      </Section>

      <Section title="Preferences">
        <InstallAppMenuLink />
        <Tile text="Notifications" icon={Bell} page="/home/notifications" description="Alerts and activity" />
        <Tile text="Privacy & Security" icon={Shield} page="/privacy" description="Control your data" disabled disabledReason="Coming soon" />
        <Tile text="Payment Methods" icon={CreditCard} page="/payments" description="Cards and accounts" disabled disabledReason="Coming soon" />
        <Tile text="Statistics" icon={BarChart} page="/stats" description="Your activity" disabled disabledReason="Coming soon" />
      </Section>

      <Section title="Support">
        <Tile text="Help Center" icon={HelpCircle} page="#" description="FAQs and contact" disabled disabledReason="Coming soon" />
        <Tile text="Settings" icon={Settings} page="#" description="App preferences" disabled disabledReason="Coming soon" />
      </Section>

      <button
        type="button"
        onClick={() => navigate('/logout')}
        className="mt-8 flex w-full items-center justify-center gap-2.5 rounded-full border border-[#f3c9c5] bg-white py-3.5 text-[15px] font-semibold text-[#d0342a] transition-colors hover:bg-[#fdf1f0]"
      >
        <LogOut className="h-5 w-5" />
        Log out
      </button>

      <p className="pt-6 text-center text-[13px] text-[#8e8496]">Vhennus · Version 2.4.1 · © {new Date().getFullYear()}</p>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-[13px] font-bold uppercase tracking-[0.06em] text-[#8e8496]">{title}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{children}</div>
    </section>
  )
}

interface TileProps {
  text: string
  icon: IconType
  page: string
  description?: string
  disabled?: boolean
  disabledReason?: string
}

const Tile: React.FC<TileProps> = ({ text, icon: Icon, page, description, disabled = false, disabledReason }) => {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      onClick={() => {
        if (!disabled) navigate(page)
      }}
      disabled={disabled}
      className={[
        'relative flex min-h-[148px] flex-col items-start gap-3 rounded-[20px] border bg-white p-4 text-left transition-all',
        disabled ? 'cursor-not-allowed border-[#e9e9ec]' : 'border-[#e9e9ec] hover:border-[#120a16] active:scale-[0.98]',
      ].join(' ')}
    >
      <span className={`grid h-11 w-11 place-items-center rounded-[14px] ${disabled ? 'bg-[#f5f5f7] text-[#8e8496]' : 'bg-[#f4eefb] text-[#6e1fa3]'}`}>
        <Icon className="h-[22px] w-[22px]" />
      </span>
      {disabled && <Lock className="absolute right-4 top-4 h-4 w-4 text-[#8e8496]" />}
      <span className="mt-auto">
        <span className={`block text-[15px] font-bold ${disabled ? 'text-[#5e5668]' : 'text-[#120a16]'}`}>{text}</span>
        {description && <span className="mt-0.5 block text-[13px] leading-snug text-[#8e8496]">{description}</span>}
        {disabled && disabledReason && (
          <span className="mt-2 inline-block rounded-full bg-[#f2f2f4] px-2.5 py-0.5 text-[11px] font-semibold text-[#5e5668]">{disabledReason}</span>
        )}
      </span>
    </button>
  )
}

/**
 * PWA entry: tapping it fires the browser install prompt (captured at
 * startup), then asks for the notification permission. On platforms without
 * programmatic install (iOS Safari) it explains the manual steps instead.
 */
const InstallAppMenuLink: React.FC = () => {
  const { canInstall } = usePwaInstall()
  const [busy, setBusy] = useState(false)
  const installed = isPwaInstalled()
  const perm = notificationPermission()
  const fullyDone = installed && perm === 'granted'

  const subtitle = !installed
    ? 'Install + enable notifications'
    : perm === 'granted'
      ? 'Installed • Notifications on'
      : 'Installed — tap to enable notifications'

  const handleClick = async () => {
    if (busy) return
    setBusy(true)
    try {
      if (!installed && !canInstall) {
        toast.info(
          'To install: open your browser menu → "Add to Home Screen" (on iPhone: Share → Add to Home Screen).',
          { autoClose: 7000 },
        )
        return
      }

      // Start BOTH calls inside the tap, before awaiting anything. The
      // browser drops the permission dialog if it is requested after an
      // await (i.e. once the install prompt has consumed the gesture).
      const installPromise = installed ? null : promptPwaInstall()
      const permissionPromise = requestNotificationPermission()

      if (installPromise) {
        const outcome = await installPromise
        if (outcome === 'accepted') {
          toast.success('Vhennus installed!')
        } else if (outcome === 'dismissed') {
          toast.info('Install dismissed — you can try again anytime.')
        } else {
          toast.info(
            'Install is not available right now — use your browser menu → "Add to Home Screen".',
            { autoClose: 7000 },
          )
        }
      }

      const result = await permissionPromise
      if (result === 'granted') {
        toast.success('Notifications enabled.')
        // Register this browser for push delivery (best-effort).
        try {
          const token = await ensurePushToken()
          if (token) await registerPushToken(token)
        } catch {
          /* token save is best-effort */
        }
      } else if (result === 'denied') {
        toast.error('Notifications blocked — allow them in your browser site settings.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className="flex w-full items-center gap-4 rounded-[20px] bg-[#f4eefb] bg-[radial-gradient(#d9c8ef_1px,transparent_1px)] p-4 text-left transition-colors [background-size:16px_16px] hover:bg-[#efe6f9] disabled:opacity-60 col-span-2 sm:col-span-3 sm:p-5"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#6e1fa3] text-white">
        <Smartphone className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-bold text-[#120a16]">Install the Vhennus app</span>
        <span className="block text-[13px] text-[#5e5668]">{subtitle}</span>
      </span>
      {fullyDone ? (
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#e8f6ef]"><Check className="h-4 w-4 text-[#1f8a5b]" /></span>
      ) : (
        <span className="hidden rounded-full bg-[#120a16] px-4 py-2 text-[13px] font-semibold text-white sm:inline">{installed ? 'Enable' : 'Install'}</span>
      )}
    </button>
  )
}

export default MenuPage
