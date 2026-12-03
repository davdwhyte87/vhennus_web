import {
  BarChart,
  Bell,
  Bitcoin,
  Check,
  ChevronRight,
  CreditCard,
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
import AppCard from '../../../Shared/components/AppCard.tsx'
import PageHeader from '../../../Shared/components/PageHeader.tsx'
import {
  isPwaInstalled,
  notificationPermission,
  promptPwaInstall,
  requestNotificationPermission,
  usePwaInstall,
} from '../../../Shared/pwaInstall.ts'
import { ensurePushToken } from '../../../Shared/firebase.ts'
import { registerPushToken } from '../../notifications/api.ts'

const MenuPage: React.FC = () => {
  const navigate = useNavigate()
  const logoutClassName = [
    'mt-6 flex w-full items-center justify-center gap-3',
    'border border-red-300 bg-white p-4 font-medium text-red-600 rounded-2xl',
    'transition-colors hover:bg-red-50',
  ].join(' ')

  return (
    <div className="min-h-screen">
      <div className="mx-5 mt-2 rounded-[28px] bg-[radial-gradient(120%_120%_at_100%_0%,#c578de_0%,transparent_55%),radial-gradient(120%_120%_at_0%_100%,#af47d2_0%,transparent_55%),linear-gradient(135deg,#912fb1,#3e164b)] px-6 pb-10 pt-10 text-left text-[#ffffff] sm:mx-8 sm:px-10">
        <h1 className="mt-2 font-serif text-[clamp(30px,5vw,44px)] tracking-tight">
          Menu
        </h1>
      </div>

      <main className="px-5 py-6 sm:px-8">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <MenuItem
            text="Wallet"
            icon={Wallet}
            page="/wallet"
            description="Manage your balance"
            disabled
            disabledReason="Coming soon"
          />
          <MenuItem
            text="Profile"
            icon={User}
            page="/myprofile"
            description="Edit your profile"
          />
          <MenuItem
            text="Membership"
            icon={Medal}
            page="/home/membership"
            description="Become a member"
          />
          <MenuItem
            text="Earnings"
            icon={Bitcoin}
            page="/earnings"
            description="View your income"
            disabled
            disabledReason="Coming to web soon"
          />
          <MenuItem
            text="Friends"
            icon={Users}
            page="/friends"
            description="Manage connections"
            disabled
          />
        </div>

        <div className="mt-6">
          <PageHeader title="Preferences" />
          <AppCard className="mt-3 p-0">
            <div className="divide-y divide-[#eee3f2]/40">
              <InstallAppMenuLink />
              <MenuLink
                text="Notifications"
                icon={Bell}
                page="/home/notifications"
              />
              <MenuLink
                text="Privacy & Security"
                icon={Shield}
                page="/privacy"
                disabled
              />
              <MenuLink
                text="Payment Methods"
                icon={CreditCard}
                page="/payments"
                disabled
              />
              <MenuLink
                text="Statistics"
                icon={BarChart}
                page="/stats"
                disabled
              />
            </div>
          </AppCard>
        </div>

        <div className="mt-6">
          <PageHeader title="Support" />
          <AppCard className="mt-3 p-0">
            <div className="divide-y divide-[#eee3f2]/40">
              <MenuLink
                text="Help Center"
                icon={HelpCircle}
                page="#"
                disabled
              />
              <MenuLink
                text="Settings"
                icon={Settings}
                page="#"
                disabled
              />
            </div>
          </AppCard>
        </div>

        <button
          type="button"
          onClick={() => navigate('/logout')}
          className={logoutClassName}
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>

        <p className="py-6 text-center text-sm text-[#685a6d]">
          Version 2.4.1 • © 2025
        </p>
      </main>
    </div>
  )
}

interface MenuItemProps {
  text: string
  icon: React.ForwardRefExoticComponent<
    Omit<React.SVGProps<SVGSVGElement>, 'ref'>
  >
  page: string
  description?: string
  disabled?: boolean
  disabledReason?: string
}

const MenuItem: React.FC<MenuItemProps> = ({
  text,
  icon: Icon,
  page,
  description,
  disabled = false,
  disabledReason,
}) => {
  const navigate = useNavigate()

  return (
    <button
      type="button"
      onClick={() => {
        if (!disabled) navigate(page)
      }}
      disabled={disabled}
      className={[
        'flex flex-col items-center gap-3 border border-[#eee3f2] bg-white p-5 text-center transition-all rounded-2xl',
        disabled
          ? 'cursor-not-allowed opacity-60'
          : 'hover:border-[#af47d2] active:scale-[0.98]',
      ].join(' ')}
    >
      <span
        className={[
          'grid h-14 w-14 place-items-center rounded-2xl',
          disabled ? 'bg-[#912fb1]/20 text-white' : 'bg-[#912fb1] text-[#e9d0f1]',
        ].join(' ')}
      >
        <Icon className="h-7 w-7" />
      </span>
      <span>
        <span className="block font-medium text-[#130b16]">{text}</span>
        {description && (
          <span className="mt-1 block text-sm text-[#685a6d]">
            {description}
          </span>
        )}
        {disabled && disabledReason && (
          <span className="mt-2 inline-block rounded-full bg-[#af47d2]/15 px-2.5 py-1 text-xs font-medium text-[#af47d2]">
            {disabledReason}
          </span>
        )}
      </span>
      {disabled && <Lock className="h-4 w-4 text-[#685a6d]" />}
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
      className="flex w-full items-center justify-between p-4 transition-colors hover:bg-[#fbf5fc] disabled:opacity-60"
    >
      <span className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center bg-[#912fb1] text-[#e9d0f1] rounded-2xl">
          <Smartphone className="h-5 w-5" />
        </span>
        <span className="text-left">
          <span className="block font-medium text-[#130b16]">Install App</span>
          <span className="block text-xs font-medium text-[#af47d2]">{subtitle}</span>
        </span>
      </span>
      <span className="flex items-center gap-2">
        {fullyDone ? (
          <Check className="h-4 w-4 text-green-600" />
        ) : (
          <ChevronRight className="h-4 w-4 text-[#685a6d]" />
        )}
      </span>
    </button>
  )
}

interface MenuLinkProps {  text: string
  icon: React.ForwardRefExoticComponent<
    Omit<React.SVGProps<SVGSVGElement>, 'ref'>
  >
  page: string
  badge?: string
  disabled?: boolean
  disabledReason?: string
}

const MenuLink: React.FC<MenuLinkProps> = ({
  text,
  icon: Icon,
  page,
  badge,
  disabled = false,
  disabledReason,
}) => {
  const navigate = useNavigate()

  return (
    <button
      type="button"
      onClick={() => {
        if (!disabled) navigate(page)
      }}
      disabled={disabled}
      className={[
        'flex w-full items-center justify-between p-4 transition-colors',
        disabled ? 'cursor-not-allowed' : 'hover:bg-[#fbf5fc]',
      ].join(' ')}
    >
      <span className="flex items-center gap-3">
        <span
          className={[
            'grid h-9 w-9 place-items-center',
            disabled
              ? 'bg-[#912fb1]/5 text-[#685a6d]'
              : 'bg-[#912fb1] text-[#e9d0f1]',
          ].join(' ')}
        >
          <Icon className="h-5 w-5" />
        </span>
        <span className="text-left">
          <span
            className={[
              'block font-medium',
              disabled ? 'text-[#685a6d]' : 'text-[#130b16]',
            ].join(' ')}
          >
            {text}
          </span>
          {disabled && disabledReason && (
            <span className="block text-xs font-medium text-[#af47d2]">
              {disabledReason}
            </span>
          )}
        </span>
      </span>

      <span className="flex items-center gap-2">
        {badge && !disabled && (
          <span className="bg-[#af47d2] px-2 py-0.5 text-xs font-medium text-white">
            {badge}
          </span>
        )}
        {disabled ? (
          <Lock className="h-4 w-4 text-[#685a6d]" />
        ) : (
          <ChevronRight className="h-4 w-4 text-[#685a6d]" />
        )}
      </span>
    </button>
  )
}

export default MenuPage
