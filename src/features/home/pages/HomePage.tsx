import { useEffect, useState, type ReactNode } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Gamepad2,
  Globe,
  Layers,
  Menu,
  Sprout,
  Store,
  Users,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../auth/useAuthStore'
import Logo from '../../../Shared/components/Logo'
import heroPlanet from '../../../assets/illustrations/hero-planet.svg'
import socialArt from '../../../assets/illustrations/social.svg'
import businessArt from '../../../assets/illustrations/business.svg'
import gamingArt from '../../../assets/illustrations/gaming.svg'
import communityArt from '../../../assets/illustrations/community.svg'

/* ------------------------------------------------------------------
   PLACEHOLDERS — replace with real values before launch.
------------------------------------------------------------------- */
const CONTACT_EMAIL = 'team@vhennus.org'
const SOCIAL_LINKS = [
  { label: 'WhatsApp group', href: '/community/whatsapp' },
  { label: 'Facebook group', href: '/community/facebook' },
  { label: 'X', href: '#' },
  { label: 'Instagram', href: '#' },
  { label: 'LinkedIn', href: '#' },
  { label: 'YouTube', href: '#' },
  { label: 'Discord', href: '#' },
]
const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: '#' },
  { label: 'Terms of Use', href: '#' },
  { label: 'Cookie Policy', href: '#' },
]

const NAV = [
  { label: 'About', href: '#about' },
  { label: 'Ecosystem', href: '#ecosystem' },
  { label: 'Vision', href: '#vision' },
  { label: 'Why Vhennus', href: '#why' },
]

const HIGHLIGHTS = [
  { icon: Users, title: 'People', text: 'Build your identity', bg: 'bg-[#f1e7fb]' },
  { icon: Store, title: 'Business', text: 'Showcase what you make', bg: 'bg-[#ffede6]' },
  { icon: Gamepad2, title: 'Play', text: 'Challenge anyone', bg: 'bg-[#e8f7f2]' },
  { icon: Globe, title: 'Worldwide', text: 'One global community', bg: 'bg-[#fff6de]' },
]

const PILLARS = [
  {
    id: 'social',
    art: socialArt,
    bg: 'bg-[#f1e7fb]',
    kicker: 'Connect · Social Network',
    title: 'A world of connections.',
    lead: 'Your profile is your place on the planet. From there, the whole world is within reach.',
    points: [
      'Create your digital identity and profile',
      'Connect with people around the world',
      'Share content and join communities',
      'Discover the businesses and brands behind the people',
    ],
    cta: 'Explore social',
  },
  {
    id: 'business',
    art: businessArt,
    bg: 'bg-[#ffede6]',
    kicker: 'Discover · Business & Products',
    title: 'Where customers find you.',
    lead: "Businesses don't sit outside the community — they're part of it. Show what you make to the people most likely to love it.",
    points: [
      'Establish your business presence',
      'Showcase products and services',
      'Reach new audiences across the planet',
      'Connect directly with your customers',
    ],
    cta: 'Explore business',
  },
  {
    id: 'gaming',
    art: gamingArt,
    bg: 'bg-[#e8f7f2]',
    kicker: 'Play · Mobile Gaming',
    title: 'Play without borders.',
    lead: 'Fun, competition and friendship, all in one place. Your next opponent could be across the street or across the world.',
    points: [
      'Discover new mobile games',
      'Play with people around the globe',
      'Challenge your friends',
      'Enjoy interactive experiences together',
    ],
    cta: 'Explore gaming',
  },
]

const JOURNEY = [
  { step: 'Connect', text: 'You meet someone new.' },
  { step: 'Discover', text: 'You find their business.' },
  { step: 'Explore', text: 'You browse what they make.' },
  { step: 'Play', text: 'You challenge them to a game.' },
]

const REASONS = [
  { icon: Layers, bg: 'bg-[#f1e7fb]', title: 'Many experiences, one place', text: 'Social, business and gaming live side by side — no jumping between disconnected apps.' },
  { icon: Users, bg: 'bg-[#ffede6]', title: 'People and brands, together', text: 'Businesses are part of the community, not interruptions to it. Discovery happens naturally.' },
  { icon: Globe, bg: 'bg-[#e8f7f2]', title: 'Global from day one', text: 'Every connection, product and game is open to a community that spans the world.' },
  { icon: Compass, bg: 'bg-[#fff6de]', title: 'Discovery through people', text: 'Find businesses and products through the people and communities you already trust.' },
  { icon: Gamepad2, bg: 'bg-[#eaf0ff]', title: 'Fun is part of the fabric', text: 'Play is built into the planet, giving people more reasons to meet, return and connect.' },
  { icon: Sprout, bg: 'bg-[#fce8f6]', title: 'A world that keeps growing', text: 'Vhennus is built to evolve, so the possibilities expand as the planet does.' },
]

/* ------------------------------------------------------------------ */

function Pill({ children, tone = 'violet' }: { children: ReactNode; tone?: 'violet' | 'white' }) {
  return (
    <span
      className={[
        'inline-flex rounded-full px-3.5 py-1.5 text-[13px] font-semibold tracking-[0.02em] text-[#6e1fa3]',
        tone === 'white' ? 'bg-white' : 'bg-[#f1e7fb]',
      ].join(' ')}
    >
      {children}
    </span>
  )
}

function SectionHeading({ pill, title, text }: { pill: string; title: ReactNode; text?: string }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
      <Pill>{pill}</Pill>
      <h2 className="mt-5 text-[34px] font-bold leading-[1.08] tracking-[-0.03em] text-[#120a16] sm:text-[52px]">
        {title}
      </h2>
      {text && <p className="mt-4 max-w-2xl text-[16px] leading-[1.55] text-[#5e5668] sm:text-[19px]">{text}</p>}
    </div>
  )
}

/** Flat lilac backdrop with a faint dot grid and a solid "planet" disc — no gradients. */
function DotBackdrop({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div
        className="absolute inset-0 opacity-[0.13]"
        style={{ backgroundImage: 'radial-gradient(#6e1fa3 1.6px, transparent 1.6px)', backgroundSize: '26px 26px' }}
      />
    </div>
  )
}

export default function HomePage() {
  const navigate = useNavigate()
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn())
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [menuOpen])

  const enter = () => navigate(isLoggedIn ? '/home/feeds' : '/signup')
  const login = () => navigate(isLoggedIn ? '/home/feeds' : '/login')

  const primaryBtn =
    'inline-flex items-center justify-center gap-2 rounded-full bg-[#6e1fa3] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#5b1a8a]'
  const outlineBtn =
    'inline-flex items-center justify-center gap-2 rounded-full border border-[#120a16] bg-white px-6 py-3.5 text-[15px] font-semibold text-[#120a16] transition-colors hover:bg-[#f5f5f7]'

  return (
    <div id="top" className="min-h-screen overflow-x-hidden bg-white text-[#120a16]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold"
      >
        Skip to content
      </a>

      {/* NAV */}
      <header className="sticky top-0 z-50 border-b border-[#e9e1f2] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-[1200px] items-center justify-between px-5 sm:px-8">
          <a href="#top" aria-label="Vhennus home">
            <Logo />
          </a>
          <nav className="hidden items-center gap-9 md:flex" aria-label="Main">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="text-[15px] font-medium text-[#120a16] hover:text-[#6e1fa3]">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="hidden items-center gap-5 md:flex">
            <button type="button" onClick={login} className="text-[15px] font-semibold text-[#6e1fa3]">
              {isLoggedIn ? 'Open app' : 'Log in'}
            </button>
            <button type="button" onClick={enter} className={primaryBtn}>
              Join Vhennus <ArrowUpRight size={16} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        {menuOpen && (
          <div id="mobile-menu" className="fixed inset-x-0 top-[76px] bottom-0 z-50 flex flex-col gap-2 overflow-y-auto bg-white px-5 pb-10 pt-4 md:hidden">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-[#f0eaf5] py-4 text-[22px] font-semibold tracking-[-0.02em]"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-6 flex flex-col gap-3">
              <button type="button" onClick={() => { setMenuOpen(false); enter() }} className={primaryBtn}>
                Join Vhennus <ArrowUpRight size={16} />
              </button>
              <button type="button" onClick={() => { setMenuOpen(false); login() }} className={outlineBtn}>
                {isLoggedIn ? 'Open the app' : 'Log in'}
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="main">
        {/* HERO */}
        <section aria-labelledby="hero-title" className="relative overflow-hidden bg-[#f4eefb] px-5 pb-16 pt-6 sm:px-8 sm:pb-24">
          <DotBackdrop />
          <div className="relative mx-auto flex max-w-[1200px] flex-col items-center text-center">
            <div className="relative w-full max-w-[880px]">
              <div aria-hidden="true" className="absolute left-1/2 top-1/2 aspect-square w-[64%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e8dbf8]" />
              <div aria-hidden="true" className="absolute left-1/2 top-1/2 aspect-square w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-dashed border-[#6e1fa3]/15" />
              <img src={heroPlanet} alt="A small planet with homes, a market stall and an arcade, with people meeting on its surface" className="relative mx-auto w-full" width={1200} height={900} />
            </div>
            <h1 id="hero-title" className="-mt-4 text-[40px] font-bold leading-[1.04] tracking-[-0.04em] sm:-mt-10 sm:text-[76px]">
              One digital planet.
              <br />
              <span className="text-[#6e1fa3]">Endless possibilities.</span>
            </h1>
            <p className="mt-5 max-w-[620px] text-[16px] leading-[1.55] text-[#5e5668] sm:text-[20px]">
              Vhennus brings people, businesses, products and play into one connected world — so every connection can lead somewhere new.
            </p>
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <button type="button" onClick={enter} className={primaryBtn}>
                Join the ecosystem <ArrowUpRight size={16} />
              </button>
              <a href="#ecosystem" className={outlineBtn}>
                Explore the planet <ArrowDown size={16} />
              </a>
            </div>
          </div>
        </section>

        {/* HIGHLIGHTS */}
        <section aria-label="Vhennus in four words" className="px-5 py-14 sm:px-8 sm:py-20">
          <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {HIGHLIGHTS.map(({ icon: Icon, title, text, bg }) => (
              <div key={title} className={`flex flex-col gap-3 rounded-[20px] p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-6 ${bg}`}>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white">
                  <Icon className="h-5 w-5 text-[#6e1fa3]" />
                </span>
                <span>
                  <span className="block text-[18px] font-bold tracking-[-0.02em] sm:text-[20px]">{title}</span>
                  <span className="block text-[13px] text-[#5e5668] sm:text-[14px]">{text}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="bg-[#f7f1fe] px-5 py-16 sm:px-8 sm:py-28">
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-[1fr_520px] lg:gap-20">
            <div>
              <Pill>About Vhennus</Pill>
              <h2 className="mt-5 text-[36px] font-bold leading-[1.04] tracking-[-0.03em] sm:text-[56px]">
                Not another app.
                <br />
                An entire world.
              </h2>
              <p className="mt-6 text-[18px] font-medium leading-[1.4] tracking-[-0.01em] sm:text-[22px]">
                Vhennus is a digital planet — a place where social life, business and entertainment share the same ground.
              </p>
              <p className="mt-5 text-[15px] leading-[1.6] text-[#5e5668] sm:text-[17px]">
                Most of the internet keeps these experiences apart. You talk in one place, shop in another and play somewhere else. Vhennus brings them together, so the people you meet, the businesses you find and the games you play are all part of one connected environment.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <div className="rounded-[28px] bg-[#6e1fa3] p-7 text-white sm:p-9">
                <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#f1e7fb]">Always connected</p>
                <p className="mt-2 text-[30px] font-bold leading-[1.05] tracking-[-0.03em] sm:text-[40px]">
                  Your world,
                  <br />
                  in your hand.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {[
                  { icon: Users, label: 'People' },
                  { icon: Store, label: 'Businesses' },
                  { icon: Gamepad2, label: 'Play' },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col gap-3 rounded-[22px] bg-white p-4 sm:p-5">
                    <Icon className="h-6 w-6 text-[#ff5a36]" />
                    <span className="text-[15px] font-bold tracking-[-0.02em] sm:text-[19px]">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ECOSYSTEM */}
        <section id="ecosystem" className="px-5 py-16 sm:px-8 sm:py-28">
          <SectionHeading
            pill="The Ecosystem"
            title="Many worlds. One planet."
            text="It starts with social, business and gaming — and the planet keeps growing, with new worlds on the way."
          />
          <div className="mx-auto mt-14 flex max-w-[1200px] flex-col gap-16 sm:mt-24 sm:gap-24">
            {PILLARS.map((pillar, index) => (
              <article
                key={pillar.id}
                id={pillar.id}
                className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-20 ${index % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}
              >
                <div className={`flex items-center justify-center rounded-[32px] p-6 sm:p-10 ${pillar.bg}`}>
                  <img src={pillar.art} alt="" className="w-full max-w-[480px]" width={600} height={480} loading="lazy" />
                </div>
                <div>
                  <Pill tone="white">{pillar.kicker}</Pill>
                  <h3 className="mt-5 text-[32px] font-bold leading-[1.04] tracking-[-0.03em] sm:text-[48px]">{pillar.title}</h3>
                  <p className="mt-4 text-[16px] leading-[1.55] text-[#5e5668] sm:text-[18px]">{pillar.lead}</p>
                  <ul className="mt-6 flex flex-col gap-3">
                    {pillar.points.map((point) => (
                      <li key={point} className="flex items-center gap-3 text-[15px] sm:text-[16px]">
                        <span className={`grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full ${pillar.bg}`}>
                          <Check className="h-3.5 w-3.5 text-[#6e1fa3]" strokeWidth={3} />
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={enter} className={`${outlineBtn} mt-7`}>
                    {pillar.cta} <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* JOURNEY */}
        <section className="bg-[#f7f1fe] px-5 py-16 sm:px-8 sm:py-28">
          <SectionHeading
            pill="Where everything connects"
            title="One conversation can open a whole world."
            text="Every connection on Vhennus can lead somewhere new — a person, a product, a game, a world."
          />
          <ol className="relative mx-auto mt-14 grid max-w-[1200px] gap-8 sm:mt-20 md:grid-cols-4 md:gap-6">
            <span aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-9 hidden border-t-2 border-dashed border-[#a855f7]/50 md:block" />
            {JOURNEY.map((item, index) => (
              <li key={item.step} className="relative flex items-center gap-5 md:flex-col md:text-center">
                <span className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-full border-[6px] border-[#f7f1fe] bg-[#6e1fa3] text-[26px] font-bold text-white">
                  {index + 1}
                </span>
                <span>
                  <span className="block text-[24px] font-bold tracking-[-0.02em] sm:text-[28px]">{item.step}</span>
                  <span className="block text-[15px] text-[#5e5668] sm:text-[16px]">{item.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* WHY */}
        <section id="why" className="px-5 py-16 sm:px-8 sm:py-28">
          <SectionHeading
            pill="Why Vhennus"
            title="Better when it's all connected."
            text="When people, businesses and play share one environment, every part makes the others more valuable."
          />
          <div className="mx-auto mt-14 grid max-w-[1200px] gap-4 sm:mt-20 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {REASONS.map(({ icon: Icon, bg, title, text }) => (
              <div key={title} className={`rounded-[24px] border border-[#eee6f5] p-6 sm:p-8 ${bg}`}>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-white">
                  <Icon className="h-6 w-6 text-[#6e1fa3]" />
                </span>
                <h3 className="mt-5 text-[20px] font-bold tracking-[-0.02em] sm:text-[22px]">{title}</h3>
                <p className="mt-2 text-[15px] leading-[1.55] text-[#5e5668] sm:text-[16px]">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* VISION */}
        <section id="vision" className="px-5 pb-16 sm:px-8 sm:pb-28">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center rounded-[28px] bg-[#efe4fb] px-6 py-14 text-center sm:rounded-[40px] sm:px-20 sm:py-24">
            <Pill tone="white">Our Vision</Pill>
            <h2 className="mt-5 max-w-[900px] text-[38px] font-bold leading-[1.04] tracking-[-0.04em] sm:text-[72px]">
              The future is <span className="text-[#6e1fa3]">interconnected.</span>
            </h2>
            <p className="mt-5 max-w-[680px] text-[15px] leading-[1.55] text-[#3d3445] sm:text-[20px]">
              We're building a digital planet that brings more possibilities into one environment — a place where people and businesses can take part in the evolving digital world, together.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2 sm:gap-3">
              {['Connect.', 'Discover.', 'Play.', 'Explore.'].map((word) => (
                <span key={word} className="rounded-full bg-white/75 px-5 py-2.5 text-[16px] font-bold text-[#6e1fa3] sm:px-6 sm:py-3 sm:text-[20px]">
                  {word}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* JOIN */}
        <section id="join" className="px-5 pb-16 sm:px-8 sm:pb-28">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center text-center">
            <img src={communityArt} alt="A crowd of people waving on top of a purple planet" className="w-full max-w-[820px]" width={1000} height={560} loading="lazy" />
            <div className="mt-8">
              <Pill>Join the Ecosystem</Pill>
            </div>
            <h2 className="mt-5 text-[36px] font-bold leading-[1.04] tracking-[-0.04em] sm:text-[60px]">
              Your world. Your community.
              <br />
              <span className="text-[#6e1fa3]">Your possibilities.</span>
            </h2>
            <p className="mt-5 max-w-[620px] text-[16px] leading-[1.55] text-[#5e5668] sm:text-[19px]">
              Claim your place on the planet. Whether you're here to meet people, grow a business or just play, there's room for you.
            </p>
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <button type="button" onClick={enter} className={primaryBtn}>
                Create your account <ArrowRight size={16} />
              </button>
              <button type="button" onClick={login} className={outlineBtn}>
                {isLoggedIn ? 'Open the app' : 'Log in'}
              </button>
            </div>
            <div className="mt-10 grid w-full gap-4 text-left md:grid-cols-3 md:gap-5">
              {[
                { icon: Users, title: 'For people', text: 'Build your identity, find your communities and connect worldwide.' },
                { icon: Store, title: 'For businesses', text: 'Set up your presence and put your products in front of new audiences.' },
                { icon: Gamepad2, title: 'For players', text: 'Discover games and challenge friends wherever they are.' },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-4 rounded-[20px] border border-[#eee6f5] bg-white p-5 sm:p-6">
                  <Icon className="h-6 w-6 shrink-0 text-[#6e1fa3]" />
                  <span>
                    <span className="block text-[17px] font-bold tracking-[-0.01em]">{title}</span>
                    <span className="mt-1 block text-[14px] leading-[1.5] text-[#5e5668] sm:text-[15px]">{text}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#e9e1f2] px-5 pb-8 pt-14 sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div className="flex flex-col gap-4">
              <a href="#top" aria-label="Back to top">
                <Logo size="lg" />
              </a>
              <p className="text-[16px] text-[#5e5668]">One digital planet. Endless possibilities.</p>
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-[16px] font-semibold text-[#6e1fa3]">
                {CONTACT_EMAIL}
              </a>
            </div>
            <FooterCol title="Explore" links={NAV} />
            <FooterCol title="Community" links={SOCIAL_LINKS} />
            <FooterCol title="Legal" links={LEGAL_LINKS} />
          </div>
          <div className="mt-12 flex items-center justify-between border-t border-[#e9e1f2] pt-6 text-[13px]">
            <span className="text-[#5e5668]">© {new Date().getFullYear()} Vhennus. All rights reserved.</span>
            <a href="#top" className="font-medium text-[#6e1fa3]">
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FooterCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div className="flex flex-col gap-3.5">
      <p className="text-[15px] font-bold">{title}</p>
      {links.map((link) => (
        <a key={link.label} href={link.href} className="text-[15px] text-[#5e5668] hover:text-[#120a16]">
          {link.label}
        </a>
      ))}
    </div>
  )
}
