import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import vhennusLogo from '../../../assets/vlogosm.png'
import authPhoto from '../../../assets/photos/auth-connect.webp'

interface AuthLayoutProps {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
  backTo?: string
  backLabel?: string
}

export default function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  backTo,
  backLabel,
}: AuthLayoutProps) {
  const shellClassName = [
    'min-h-screen bg-white text-[#130b16]',
    'md:grid md:grid-cols-[1fr_1fr]',
  ].join(' ')
  const heroPanelClassName = [
    'relative hidden overflow-hidden p-12 text-white md:m-3 md:flex md:flex-col md:justify-between md:rounded-[32px] lg:p-16',
    'bg-[radial-gradient(120%_80%_at_50%_120%,#561c69_0%,#291132_45%,#0c060e_100%)]',
  ].join(' ')
  const backLinkClassName = [
    'mb-8 inline-flex items-center gap-2 text-sm text-[#685a6d]',
    'transition-colors hover:text-[#af47d2]',
  ].join(' ')

  return (
    <main className={`${shellClassName} text-left`}>
      <section className={heroPanelClassName}>
        {/* photo, toned into the brand plum */}
        <img src={authPhoto} alt="" className="pointer-events-none absolute inset-0 size-full object-cover opacity-60" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(22,10,26,.55)_0%,rgba(41,17,50,.75)_45%,rgba(22,10,26,.97)_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[#561c69]/30 mix-blend-multiply" />
        {/* glowing planet */}
        <div className="pointer-events-none absolute -bottom-[340px] left-1/2 aspect-square w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_50%_0%,#c578de_0%,#912fb1_18%,#912fb1_42%,#291132_70%)] shadow-[0_-40px_120px_10px_rgba(175,71,210,.45)]" />
        <div className="pointer-events-none absolute -right-24 top-24 size-[360px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-48 top-0 size-[560px] rounded-full border border-white/[0.06]" />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <img className="logo-white h-[22px] w-auto" src={vhennusLogo} alt="" />
          <span className="text-[20px] font-medium tracking-[-0.02em]">Vhennus</span>
        </Link>

        <div className="relative z-10 max-w-[540px] pb-24">
          <p className="mb-6 text-[14px] text-[#e9d0f1]">A Web3 ecosystem</p>
          <p className="text-[clamp(44px,4.6vw,72px)] font-light leading-[1] tracking-[-0.045em]">
            One digital planet.
            <br />
            <span className="bg-[linear-gradient(100deg,#e9d0f1,#af47d2_50%,#c578de)] bg-clip-text text-transparent">
              Endless possibilities.
            </span>
          </p>
          <p className="mt-8 max-w-md text-lg leading-[1.7] text-white/70">
            Connect with people, discover businesses and play with the world — all in one place.
          </p>
        </div>

        <p className="relative z-10 text-[14px] text-white/80">
          Connect. Discover. Play. Explore.
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 md:px-12 lg:px-20">
        <div className="w-full max-w-[460px]">
          <Link to="/" className="mb-12 flex items-center gap-3 md:hidden">
            <img className="h-[22px] w-auto" src={vhennusLogo} alt="" />
            <span className="text-[20px] font-medium tracking-[-0.02em]">Vhennus</span>
          </Link>

          {backTo && (
            <Link to={backTo} className={backLinkClassName}>
              <ArrowLeft size={16} />
              {backLabel}
            </Link>
          )}

          <div className="pb-8">
            <p className="mb-4 text-[14px] text-[#af47d2]">{eyebrow}</p>
            <h1 className="text-[clamp(40px,5vw,56px)] font-light leading-[1.02] tracking-[-0.04em] text-[#130b16]">
              {title}
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-[1.7] text-[#685a6d]">
              {description}
            </p>
          </div>

          <div className="pt-2">{children}</div>
        </div>
      </section>
    </main>
  )
}
