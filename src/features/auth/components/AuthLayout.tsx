import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '../../../Shared/components/Logo'
import planetArt from '../../../assets/illustrations/hero-planet.svg'
import socialArt from '../../../assets/illustrations/social.svg'
import keyArt from '../../../assets/illustrations/key.svg'
import envelopeArt from '../../../assets/illustrations/envelope.svg'

const ART = {
  planet: { src: planetArt, ratio: 'aspect-[4/3]' },
  social: { src: socialArt, ratio: 'aspect-[5/4]' },
  key: { src: keyArt, ratio: 'aspect-[5/4]' },
  envelope: { src: envelopeArt, ratio: 'aspect-[5/4]' },
}

interface AuthLayoutProps {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
  backTo?: string
  backLabel?: string
  art?: keyof typeof ART
  panelTitle?: ReactNode
  panelText?: string
}

/** Flat lilac panel: faint dot grid + solid disc + dashed orbit behind the illustration. */
function ArtStage({ art, compact = false }: { art: keyof typeof ART; compact?: boolean }) {
  return (
    <div className="relative flex items-center justify-center">
      <div aria-hidden="true" className="absolute aspect-square w-[78%] rounded-full bg-[#e8dbf8]" />
      <div aria-hidden="true" className="absolute aspect-square w-[96%] rounded-full border-[1.5px] border-dashed border-[#6e1fa3]/15" />
      <img
        src={ART[art].src}
        alt=""
        className={`relative w-full ${compact ? 'max-w-[300px]' : 'max-w-[560px]'} ${ART[art].ratio} object-contain`}
      />
    </div>
  )
}

const DOTS = {
  backgroundImage: 'radial-gradient(#6e1fa3 1.6px, transparent 1.6px)',
  backgroundSize: '26px 26px',
}

export default function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  backTo,
  backLabel,
  art = 'planet',
  panelTitle,
  panelText = 'Connect with people, discover businesses and play with the world — all in one place.',
}: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-white text-left text-[#120a16] md:grid md:grid-cols-[1fr_1fr]">
      {/* Brand panel (desktop) */}
      <section className="relative m-3 hidden overflow-hidden rounded-[32px] bg-[#f4eefb] md:flex md:flex-col md:justify-between md:p-12 lg:p-14">
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.13]" style={DOTS} />
        <Link to="/" className="relative z-10 w-fit" aria-label="Vhennus home">
          <Logo />
        </Link>
        <div className="relative z-10 my-8">
          <ArtStage art={art} />
        </div>
        <div className="relative z-10 flex flex-col gap-4">
          <p className="text-[clamp(32px,3vw,44px)] font-bold leading-[1.04] tracking-[-0.03em]">
            {panelTitle ?? (
              <>
                One digital planet.
                <br />
                <span className="text-[#6e1fa3]">Endless possibilities.</span>
              </>
            )}
          </p>
          <p className="max-w-[460px] text-[17px] leading-[1.55] text-[#3d3445]">{panelText}</p>
          <div className="flex gap-2">
            {['Connect', 'Discover', 'Play'].map((w) => (
              <span key={w} className="rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#6e1fa3]">
                {w}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Form side */}
      <section className="flex min-h-screen items-start justify-center px-5 pb-10 pt-4 sm:px-8 md:items-center md:px-12 md:py-14 lg:px-20">
        <div className="w-full max-w-[440px]">
          {/* Mobile top bar + illustration card */}
          <div className="mb-6 md:hidden">
            <div className="mb-4 flex items-center justify-between">
              {backTo ? (
                <Link to={backTo} aria-label={backLabel || 'Back'} className="grid h-10 w-10 place-items-center">
                  <ArrowLeft size={22} />
                </Link>
              ) : (
                <span className="h-10 w-10" />
              )}
              <Link to="/" aria-label="Vhennus home">
                <Logo size="sm" />
              </Link>
              <span className="h-10 w-10" />
            </div>
            <div className="relative overflow-hidden rounded-[24px] bg-[#f4eefb] px-4 py-3">
              <div aria-hidden="true" className="absolute inset-0 opacity-[0.13]" style={DOTS} />
              <ArtStage art={art} compact />
            </div>
          </div>

          {backTo && (
            <Link
              to={backTo}
              className="mb-7 hidden items-center gap-2 text-[14px] font-medium text-[#5e5668] transition-colors hover:text-[#120a16] md:inline-flex"
            >
              <ArrowLeft size={16} />
              {backLabel}
            </Link>
          )}

          <div className="pb-7">
            <span className="inline-flex rounded-full bg-[#f1e7fb] px-3.5 py-1.5 text-[13px] font-semibold text-[#6e1fa3]">
              {eyebrow}
            </span>
            <h1 className="mt-4 text-[36px] font-bold leading-[1.04] tracking-[-0.04em] sm:text-[48px]">{title}</h1>
            <p className="mt-3 max-w-md text-[15px] leading-[1.55] text-[#5e5668] sm:text-[17px]">{description}</p>
          </div>

          <div>{children}</div>
        </div>
      </section>
    </main>
  )
}
