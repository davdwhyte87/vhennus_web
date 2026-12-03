import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../auth/useAuthStore'
import vhennusLogo from '../../../assets/vlogosm.png'
import socialPhoto from '../../../assets/photos/social-friends.webp'
import businessPhoto from '../../../assets/photos/business-market.webp'
import gamingPhoto from '../../../assets/photos/gaming-mobile.webp'
import worldPhoto from '../../../assets/photos/world-city.webp'
import joinPhoto from '../../../assets/photos/join-community.webp'
import authPhoto from '../../../assets/photos/auth-connect.webp'
import './landing.css'

/* ------------------------------------------------------------------
   PLACEHOLDERS — replace with real values before launch.
   (Not invented on purpose: these were not provided in the brief.)
------------------------------------------------------------------- */
const CONTACT_EMAIL = 'team@vhennus.org'
const SOCIAL_LINKS = [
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

type Pillar = {
  id: string
  kicker: string
  title: string
  text: string
  photo: string
  alt: string
}

const PILLARS: Pillar[] = [
  {
    id: 'social',
    kicker: 'Connect',
    title: 'Social Network',
    text: 'Build your digital identity, meet people across the world and grow communities around what you care about.',
    photo: socialPhoto,
    alt: 'Friends outdoors looking at their phones together',
  },
  {
    id: 'business',
    kicker: 'Discover',
    title: 'Business & Products',
    text: 'Give your business a home on the planet. Showcase what you make and reach the people looking for it.',
    photo: businessPhoto,
    alt: 'Customers visiting a small outdoor food stall',
  },
  {
    id: 'gaming',
    kicker: 'Play',
    title: 'Mobile Gaming',
    text: 'Find games, challenge friends and play with people everywhere. Competition with no borders.',
    photo: gamingPhoto,
    alt: 'A player holding a phone sideways, playing a mobile game',
  },
]

const JOURNEY = [
  { step: 'Connect', text: 'You meet someone new.' },
  { step: 'Discover', text: 'You find their business.' },
  { step: 'Explore', text: 'You browse what they make.' },
  { step: 'Play', text: 'You challenge them to a game.' },
]

const REASONS = [
  { title: 'Many experiences, one place', text: 'Social, business and gaming live side by side — no jumping between disconnected apps.' },
  { title: 'People and brands, together', text: 'Businesses are part of the community, not interruptions to it. Discovery happens naturally.' },
  { title: 'Global from day one', text: 'Every connection, product and game is open to a community that spans the world.' },
  { title: 'Discovery through people', text: 'Find businesses and products through the people and communities you already trust.' },
  { title: 'Fun is part of the fabric', text: 'Play is built into the planet, giving people more reasons to meet, return and connect.' },
  { title: 'A world that keeps growing', text: 'Vhennus is built to evolve, so the possibilities expand as the planet does.' },
]

/* ------------------------------------------------------------------ */

export default function HomePage() {
  const navigate = useNavigate()
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn())
  const [menuOpen, setMenuOpen] = useState(false)
  const progressRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const value = max > 0 ? Math.min(window.scrollY / max, 1) : 0
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${value})`
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.setAttribute('data-revealed', 'true')
        observer.unobserve(entry.target)
      }
    }), { threshold: 0.08, rootMargin: '0px 0px -40px 0px' })
    document.querySelectorAll('.vh-reveal').forEach((el) => observer.observe(el))
    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [])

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

  return (
    <div id="top" className="vh min-h-screen overflow-x-hidden">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-[#F3EFE6] focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-[#120A16]">
        Skip to content
      </a>

      {/* ---------------- NAV ---------------- */}
      <header className="fixed inset-x-0 top-0 z-50 bg-[#120A16] text-[#F3EFE6]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-10">
          <a href="#top" className="flex items-center gap-3" aria-label="Vhennus home">
            <img src={vhennusLogo} alt="" className="logo-white h-5 w-auto" />
            <span className="text-[12px] font-semibold uppercase tracking-[.24em]">Vhennus</span>
          </a>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="vh-link text-[13px] font-medium text-[#F3EFE6]/70 transition-colors hover:text-[#F3EFE6]">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-6 lg:flex">
            <button type="button" onClick={login} className="text-[13px] font-medium text-[#F3EFE6]/70 transition-colors hover:text-[#F3EFE6]">
              {isLoggedIn ? 'Open app' : 'Log in'}
            </button>
            <button type="button" onClick={enter} className="group inline-flex items-center gap-2 rounded-[3px] bg-[#F3EFE6] px-5 py-2.5 text-[13px] font-semibold text-[#120A16] transition-colors hover:bg-[#FF5A36]">
              Join Vhennus
              <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </div>

          <button
            type="button"
            className="grid size-10 place-items-center lg:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F3EFE6]/10">
          <div ref={progressRef} className="h-full origin-left scale-x-0 bg-[#A855F7] transition-transform duration-150" />
        </div>

        {menuOpen && (
          <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-[#F3EFE6]/10 bg-[#120A16] px-5 pb-10 pt-6 text-[#F3EFE6] lg:hidden">
            <nav className="flex flex-col" aria-label="Mobile">
              {NAV.map((item, index) => (
                <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="flex items-center justify-between border-b border-[#F3EFE6]/15 py-5">
                  <span className="text-[clamp(30px,9vw,44px)] font-semibold tracking-[-.04em]">{item.label}</span>
                  <span className="vh-label text-[#F3EFE6]/30">{String(index + 1).padStart(2, '0')}</span>
                </a>
              ))}
            </nav>
            <div className="mt-8 grid gap-3">
              <button type="button" onClick={() => { setMenuOpen(false); enter() }} className="inline-flex items-center justify-between rounded-[3px] bg-[#F3EFE6] px-5 py-4 text-[14px] font-semibold text-[#120A16]">
                Join Vhennus <ArrowUpRight size={16} />
              </button>
              <button type="button" onClick={() => { setMenuOpen(false); login() }} className="rounded-[3px] border border-[#F3EFE6]/30 px-5 py-4 text-left text-[14px] font-medium text-[#F3EFE6]">
                {isLoggedIn ? 'Open the app' : 'Log in'}
              </button>
            </div>
            <a href={`mailto:${CONTACT_EMAIL}`} className="mt-8 block text-[13px] text-[#F3EFE6]/45">{CONTACT_EMAIL}</a>
          </div>
        )}
      </header>

      <main id="main">
        {/* ---------------- HERO ---------------- */}
        <section aria-labelledby="hero-title" className="relative min-h-[100svh] overflow-hidden bg-[#120A16] text-[#F3EFE6]">
          <img src={worldPhoto} alt="A city skyline at dusk, seen from a crowded rooftop" className="vh-hero-img absolute inset-0 h-full w-full object-cover" loading="eager" decoding="async" />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,10,22,.25)_0%,rgba(18,10,22,.35)_45%,rgba(18,10,22,.94)_100%)]" />
          <div aria-hidden="true" className="absolute inset-0 bg-[#5B1A8A]/20 mix-blend-multiply" />

          <div className="relative mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-end px-5 pb-6 pt-28 md:px-10 md:pb-8">
            <div className="vh-reveal">
              <p className="vh-label flex items-center gap-2.5 text-[#D8B4FE]">
                <span className="size-1.5 bg-[#FF5A36]" /> A Web3 ecosystem
              </p>
              <h1 id="hero-title" className="vh-display mt-5 text-[clamp(52px,12.5vw,190px)]">
                One digital<br />planet.
              </h1>
            </div>

            <div className="vh-reveal vh-d1 mt-7 grid gap-7 border-t border-[#F3EFE6]/20 pt-6 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <p className="text-[clamp(28px,4.2vw,56px)] font-medium leading-[1.02] tracking-[-.045em] text-[#D8B4FE]">Endless possibilities.</p>
                <p className="mt-5 max-w-[560px] text-[15px] leading-[1.7] text-[#F3EFE6]/65 md:text-[17px]">
                  Vhennus brings people, businesses, products and play into one connected world — so every connection can lead somewhere new.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 md:justify-end">
                <button type="button" onClick={enter} className="group inline-flex items-center gap-2 rounded-[3px] bg-[#F3EFE6] px-5 py-3.5 text-[13px] font-semibold text-[#120A16] transition-colors hover:bg-[#FF5A36]">
                  Join the ecosystem
                  <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
                <a href="#about" className="group inline-flex items-center gap-2 rounded-[3px] border border-[#F3EFE6]/30 px-5 py-3.5 text-[13px] font-medium text-[#F3EFE6] transition-colors hover:border-[#F3EFE6] hover:bg-[#F3EFE6] hover:text-[#120A16]">
                  Explore the planet
                  <ArrowDown size={16} className="transition-transform group-hover:translate-y-0.5" />
                </a>
              </div>
            </div>

            <div className="vh-reveal vh-d2 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#F3EFE6]/20 pt-4">
              <div className="flex flex-wrap gap-x-8 gap-y-2 text-[10px] font-semibold uppercase tracking-[.2em] text-[#F3EFE6]/50">
                <span>People</span>
                <span>Business</span>
                <span>Play</span>
                <span>Worldwide</span>
              </div>
              <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-[#F3EFE6]/50">
                Scroll <ArrowDown size={12} />
              </span>
            </div>
          </div>
        </section>

        {/* ---------------- STATEMENT BAND ---------------- */}
        <section aria-label="Vhennus in three words" className="bg-[#6E1FA3] text-[#F3EFE6]">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-7 md:flex-row md:items-center md:justify-between md:px-10 md:py-8">
            <p className="text-[clamp(22px,3vw,38px)] font-semibold tracking-[-.035em]">Social. Business. Play. One world.</p>
            <p className="vh-label text-[#F3EFE6]/55">Built for the connected generation</p>
          </div>
        </section>

        {/* ---------------- ABOUT ---------------- */}
        <section id="about" className="scroll-mt-20 bg-[#F3EFE6]">
          <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
            <div className="relative order-2 min-h-[440px] overflow-hidden lg:order-1 lg:min-h-[780px]">
              <img src={authPhoto} alt="A person taking a photo with their phone by the water" className="vh-img absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
              <div className="absolute bottom-0 left-0 max-w-[300px] bg-[#6E1FA3] p-5 text-[#F3EFE6] md:p-6">
                <p className="vh-label text-[#F3EFE6]/60">Always connected</p>
                <p className="mt-2 text-[17px] font-medium leading-[1.3] tracking-[-.02em]">Your world, in your hand.</p>
              </div>
            </div>

            <div className="order-1 px-5 py-20 md:px-10 lg:order-2 lg:flex lg:flex-col lg:justify-center lg:py-24">
              <p className="vh-label text-[#6E1FA3]">About Vhennus</p>
              <h2 className="vh-title mt-6 text-[clamp(42px,5.2vw,84px)]">Not another app.<br />An entire world.</h2>
              <p className="mt-8 max-w-[560px] text-[21px] leading-[1.4] tracking-[-.015em] md:text-[25px]">
                Vhennus is a digital planet — a place where social life, business and entertainment share the same ground.
              </p>
              <p className="mt-6 max-w-[560px] text-[15px] leading-[1.7] text-[#625868] md:text-[17px]">
                Most of the internet keeps these experiences apart. You talk in one place, shop in another and play somewhere else. Vhennus brings them together, so the people you meet, the businesses you find and the games you play are all part of one connected environment.
              </p>
              <div className="mt-12 grid grid-cols-3 border-t border-[#120A16]/15 pt-5">
                {['People', 'Businesses', 'Play'].map((word, index) => (
                  <div key={word} className={index ? 'border-l border-[#120A16]/15 pl-4 md:pl-6' : ''}>
                    <p className="text-[18px] font-semibold tracking-[-.025em] md:text-[22px]">{word}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- ECOSYSTEM ---------------- */}
        <section id="ecosystem" className="scroll-mt-20 bg-[#120A16] px-5 py-20 text-[#F3EFE6] md:px-10 md:py-28">
          <div className="mx-auto max-w-[1440px]">
            <div className="vh-reveal grid gap-8 md:grid-cols-[1fr_.7fr] md:items-end">
              <div>
                <p className="vh-label text-[#A855F7]">The Ecosystem</p>
                <h2 className="vh-title mt-5 text-[clamp(44px,6vw,96px)]">Many worlds.<br />One planet.</h2>
              </div>
              <p className="max-w-[380px] text-[15px] leading-[1.7] text-[#F3EFE6]/55 md:justify-self-end md:text-[17px]">
                It starts with social, business and gaming — and the planet keeps growing, with new worlds on the way.
              </p>
            </div>

            <div className="mt-14 border-t border-[#F3EFE6]/20">
              {PILLARS.map((pillar) => (
                <a
                  key={pillar.id}
                  href={`#${pillar.id}`}
                  className="group grid gap-5 border-b border-[#F3EFE6]/20 px-1 py-7 transition-colors duration-300 hover:border-[#120A16]/15 hover:bg-[#F3EFE6] hover:text-[#120A16] lg:grid-cols-[1.05fr_1fr_190px_24px] lg:items-center lg:gap-10 lg:px-4 lg:py-8"
                >
                  <div>
                    <span className="vh-label text-[#A855F7] transition-colors group-hover:text-[#6E1FA3]">{pillar.kicker}</span>
                    <h3 className="mt-3 text-[clamp(30px,3.8vw,52px)] font-semibold tracking-[-.04em]">{pillar.title}</h3>
                  </div>
                  <p className="max-w-[360px] text-[15px] leading-[1.65] text-[#F3EFE6]/55 transition-colors group-hover:text-[#120A16]/60 md:text-[16px]">{pillar.text}</p>
                  <div className="h-[100px] w-[160px] overflow-hidden md:h-[112px] md:w-[190px]">
                    <img src={pillar.photo} alt={pillar.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <ArrowUpRight size={20} className="hidden text-[#F3EFE6]/40 transition-colors group-hover:text-[#120A16] lg:block" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- SOCIAL ---------------- */}
        <FeatureBand
          id="social"
          label="Social Network"
          title={<>A world of<br />connections.</>}
          lead="Your profile is your place on the planet. From there, the whole world is within reach."
          points={['Create your digital identity and profile', 'Connect with people around the world', 'Share content and join communities', 'Discover the businesses and brands behind the people']}
          image={socialPhoto}
          alt="Friends outdoors looking at their phones together"
          panel="paper"
          onJoin={enter}
        />

        {/* ---------------- BUSINESS ---------------- */}
        <FeatureBand
          id="business"
          label="Business & Products"
          title={<>Where customers<br />find you.</>}
          lead="Businesses don't sit outside the community — they're part of it. Show what you make to the people most likely to love it."
          points={['Establish your business presence', 'Showcase products and services', 'Reach new audiences across the planet', 'Connect directly with your customers']}
          image={businessPhoto}
          alt="Customers visiting a small outdoor food stall"
          panel="ink"
          align="right"
          onJoin={enter}
        />

        {/* ---------------- GAMING ---------------- */}
        <FeatureBand
          id="gaming"
          label="Mobile Gaming"
          title={<>Play without<br />borders.</>}
          lead="Fun, competition and friendship, all in one place. Your next opponent could be across the street or across the world."
          points={['Discover new mobile games', 'Play with people around the globe', 'Challenge your friends', 'Enjoy interactive experiences together']}
          image={gamingPhoto}
          alt="A player holding a phone sideways, playing a mobile game"
          panel="violet"
          onJoin={enter}
        />

        {/* ---------------- JOURNEY ---------------- */}
        <section className="bg-[#F3EFE6] px-5 py-20 md:px-10 md:py-28">
          <div className="mx-auto max-w-[1440px]">
            <div className="vh-reveal grid gap-6 md:grid-cols-[1fr_.7fr] md:items-end">
              <div>
                <p className="vh-label text-[#6E1FA3]">Where everything connects</p>
                <h2 className="vh-title mt-6 max-w-[820px] text-[clamp(40px,5.2vw,76px)]">One conversation can open a whole world.</h2>
              </div>
              <p className="max-w-[340px] text-[15px] leading-[1.7] text-[#625868] md:justify-self-end md:text-[16px]">
                Every connection on Vhennus can lead somewhere new — a person, a product, a game, a world.
              </p>
            </div>

            <div className="mt-14 grid border-t border-[#120A16]/15 sm:grid-cols-2 lg:grid-cols-4">
              {JOURNEY.map((item, index) => (
                <div key={item.step} className="border-b border-[#120A16]/15 py-7 lg:border-b-0 lg:border-r lg:pr-6 lg:last:border-r-0">
                  <span className="vh-label text-[#FF5A36]">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="mt-4 text-[clamp(28px,3.2vw,40px)] font-semibold tracking-[-.03em]">{item.step}</h3>
                  <p className="mt-2 text-[15px] text-[#625868]">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- VISION ---------------- */}
        <section id="vision" className="relative scroll-mt-20 overflow-hidden bg-[#120A16] px-5 py-24 text-[#F3EFE6] md:px-10 md:py-32">
          <div aria-hidden="true" className="vh-grid-lines absolute inset-0" />
          <div className="relative mx-auto max-w-[1440px]">
            <div className="grid gap-10 lg:grid-cols-[.35fr_1fr]">
              <div className="vh-reveal">
                <p className="vh-label text-[#A855F7]">Our Vision</p>
                <div className="mt-6 h-px w-16 bg-[#FF5A36]" />
              </div>
              <div className="vh-reveal vh-d1">
                <h2 className="vh-display text-[clamp(52px,8vw,132px)]">The future is<br /><span className="text-[#A855F7]">interconnected.</span></h2>
                <p className="mt-10 max-w-[640px] text-[17px] leading-[1.7] text-[#F3EFE6]/65 md:text-[20px]">
                  We're building a digital planet that brings more possibilities into one environment — a place where people and businesses can take part in the evolving digital world, together.
                </p>
              </div>
            </div>

            <div className="vh-reveal vh-d2 mt-20 grid border-t border-[#F3EFE6]/20 sm:grid-cols-2 md:grid-cols-4">
              {['Connect.', 'Discover.', 'Play.', 'Explore.'].map((word, index) => (
                <div key={word} className="border-b border-[#F3EFE6]/20 py-7 md:border-b-0 md:border-r md:pl-6 md:first:pl-0 md:last:border-r-0">
                  <span className="vh-label text-[#F3EFE6]/35">{String(index + 1).padStart(2, '0')}</span>
                  <p className="mt-3 text-[26px] font-semibold tracking-[-.03em] md:text-[32px]">{word}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- WHY ---------------- */}
        <section id="why" className="scroll-mt-20 bg-[#F3EFE6] px-5 py-20 md:px-10 md:py-28">
          <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[.55fr_1fr] lg:gap-20">
            <div className="vh-reveal lg:sticky lg:top-24 lg:self-start">
              <p className="vh-label text-[#6E1FA3]">Why Vhennus</p>
              <h2 className="vh-title mt-6 text-[clamp(42px,5vw,76px)]">Better when it's all connected.</h2>
              <p className="mt-6 max-w-[380px] text-[15px] leading-[1.7] text-[#625868] md:text-[16px]">
                When people, businesses and play share one environment, every part makes the others more valuable.
              </p>
            </div>

            <div className="grid gap-x-10 sm:grid-cols-2">
              {REASONS.map((reason) => (
                <div key={reason.title} className="border-t border-[#120A16]/15 py-7">
                  <h3 className="text-[21px] font-semibold tracking-[-.025em]">{reason.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.65] text-[#625868]">{reason.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- JOIN ---------------- */}
        <section id="join" className="relative scroll-mt-20 overflow-hidden bg-[#6E1FA3] text-[#F3EFE6]">
          <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[1.1fr_.9fr]">
            <div className="px-5 py-20 md:px-10 md:py-24 lg:py-28">
              <p className="vh-label text-[#F3EFE6]/60">Join the Ecosystem</p>
              <h2 className="vh-display mt-6 text-[clamp(48px,6.6vw,104px)]">Your world.<br />Your community.<br />Your possibilities.</h2>
              <p className="mt-8 max-w-[520px] text-[16px] leading-[1.7] text-[#F3EFE6]/75 md:text-[19px]">
                Claim your place on the planet. Whether you're here to meet people, grow a business or just play, there's room for you.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <button type="button" onClick={enter} className="group inline-flex items-center gap-2 rounded-[3px] bg-[#F3EFE6] px-5 py-3.5 text-[13px] font-semibold text-[#120A16] transition-colors hover:bg-[#FF5A36]">
                  Create your account
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                </button>
                <button type="button" onClick={login} className="rounded-[3px] border border-[#F3EFE6]/40 px-5 py-3.5 text-[13px] font-medium text-[#F3EFE6] transition-colors hover:border-[#F3EFE6] hover:bg-[#F3EFE6] hover:text-[#120A16]">
                  {isLoggedIn ? 'Open the app' : 'Log in'}
                </button>
              </div>

              <div className="mt-14 grid gap-6 border-t border-[#F3EFE6]/20 pt-7 sm:grid-cols-3">
                {[
                  { title: 'For people', text: 'Build your identity, find your communities and connect worldwide.' },
                  { title: 'For businesses', text: 'Set up your presence and put your products in front of new audiences.' },
                  { title: 'For players', text: 'Discover games and challenge friends wherever they are.' },
                ].map((item) => (
                  <div key={item.title}>
                    <h3 className="text-[15px] font-semibold">{item.title}</h3>
                    <p className="mt-2 text-[13px] leading-[1.6] text-[#F3EFE6]/60">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative min-h-[420px] overflow-hidden lg:min-h-full">
              <img src={joinPhoto} alt="Friends taking a selfie together in a city square" className="vh-img absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
              <div aria-hidden="true" className="absolute inset-0 bg-[#120A16]/10" />
              <div className="absolute bottom-6 left-6 bg-[#120A16] px-5 py-4 text-[#F3EFE6]">
                <p className="vh-label text-[#FF5A36]">The community</p>
                <p className="mt-1 text-[15px] font-medium">People first. Always.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ---------------- FOOTER ---------------- */}
      <footer className="bg-[#120A16] text-[#F3EFE6]">
        <div className="mx-auto max-w-[1440px] px-5 pb-6 pt-16 md:px-10 md:pt-20">
          <div className="grid gap-12 md:grid-cols-[1.5fr_.8fr_.8fr_.8fr]">
            <div>
              <a href="#top" className="flex items-center gap-3" aria-label="Back to top">
                <img src={vhennusLogo} alt="" className="logo-white h-5 w-auto" />
                <span className="text-[12px] font-semibold uppercase tracking-[.24em]">Vhennus</span>
              </a>
              <p className="mt-5 max-w-[300px] text-[15px] leading-[1.6] text-[#F3EFE6]/55">One digital planet. Endless possibilities.</p>
            </div>

            <FooterCol
              title="Explore"
              links={[
                { label: 'About', href: '#about' },
                { label: 'Ecosystem', href: '#ecosystem' },
                { label: 'Social Network', href: '#social' },
                { label: 'Business & Products', href: '#business' },
                { label: 'Gaming', href: '#gaming' },
                { label: 'Our Vision', href: '#vision' },
              ]}
            />
            <FooterCol title="Community" links={SOCIAL_LINKS} />

            <div>
              <h4 className="vh-label text-[#F3EFE6]/35">Contact</h4>
              <a href={`mailto:${CONTACT_EMAIL}`} className="mt-4 block text-[15px] text-[#F3EFE6]/70 transition-colors hover:text-[#A855F7]">{CONTACT_EMAIL}</a>
              <button type="button" onClick={enter} className="mt-6 rounded-[3px] border border-[#F3EFE6]/30 px-4 py-2.5 text-[13px] font-medium text-[#F3EFE6] transition-colors hover:border-[#F3EFE6] hover:bg-[#F3EFE6] hover:text-[#120A16]">
                Join Vhennus
              </button>
            </div>
          </div>

          <div className="mt-16 flex flex-col gap-4 border-t border-[#F3EFE6]/15 pt-6 text-[12px] text-[#F3EFE6]/40 md:flex-row md:items-center md:justify-between">
            <span>© {new Date().getFullYear()} Vhennus. All rights reserved.</span>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {LEGAL_LINKS.map((link) => (
                <a key={link.label} href={link.href} className="transition-colors hover:text-[#F3EFE6]">{link.label}</a>
              ))}
            </div>
          </div>

          <div aria-hidden="true" className="mt-12 overflow-hidden">
            <p className="vh-display select-none whitespace-nowrap text-[clamp(76px,17vw,260px)] leading-[.72] text-[#F3EFE6]/10">Vhennus</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ================================================================== */

type FeatureBandProps = {
  id: string
  label: string
  title: ReactNode
  lead: string
  points: string[]
  image: string
  alt: string
  panel: 'paper' | 'ink' | 'violet'
  align?: 'left' | 'right'
  onJoin: () => void
}

function FeatureBand({ id, label, title, lead, points, image, alt, panel, align = 'left', onJoin }: FeatureBandProps) {
  const panelStyle = panel === 'paper'
    ? 'border-[#6E1FA3] bg-[#F3EFE6] text-[#120A16]'
    : panel === 'violet'
      ? 'border-[#FF5A36] bg-[#6E1FA3] text-[#F3EFE6]'
      : 'border-[#FF5A36] bg-[#120A16] text-[#F3EFE6]'
  const labelStyle = panel === 'paper' ? 'text-[#6E1FA3]' : 'text-[#FF5A36]'
  const ruleStyle = panel === 'paper' ? 'border-[#120A16]/15' : 'border-[#F3EFE6]/20'
  const buttonStyle = panel === 'paper'
    ? 'bg-[#120A16] text-[#F3EFE6] hover:bg-[#6E1FA3]'
    : 'bg-[#F3EFE6] text-[#120A16] hover:bg-[#FF5A36]'

  return (
    <section id={id} className="group relative isolate min-h-[640px] scroll-mt-20 overflow-hidden bg-[#120A16] md:min-h-[780px]">
      <img src={image} alt={alt} loading="lazy" decoding="async" className="vh-img absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]" />
      <div aria-hidden="true" className="absolute inset-0 bg-[#120A16]/30" />

      <div className="relative mx-auto flex min-h-[640px] max-w-[1440px] items-end px-5 py-10 md:min-h-[780px] md:px-10 md:py-14">
        <div className={`w-full max-w-[580px] border-t-[5px] p-6 sm:p-8 md:p-10 ${align === 'right' ? 'ml-auto' : ''} ${panelStyle}`}>
          <p className={`vh-label ${labelStyle}`}>{label}</p>
          <h2 className="vh-title mt-4 text-[clamp(34px,4.2vw,60px)]">{title}</h2>
          <p className="mt-5 text-[15px] leading-[1.65] opacity-70 md:text-[16px]">{lead}</p>

          <ul className={`mt-7 grid gap-x-5 gap-y-2.5 border-t pt-5 sm:grid-cols-2 ${ruleStyle}`}>
            {points.map((point) => (
              <li key={point} className="flex gap-2.5 text-[13px] leading-[1.5] opacity-80">
                <span className="mt-[6px] size-1.5 shrink-0 bg-[#FF5A36]" />{point}
              </li>
            ))}
          </ul>

          <button type="button" onClick={onJoin} className={`group/btn mt-8 inline-flex items-center gap-2 rounded-[3px] px-5 py-3 text-[13px] font-semibold transition-colors ${buttonStyle}`}>
            Join Vhennus
            <ArrowUpRight size={15} className="transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
          </button>
        </div>
      </div>
    </section>
  )
}

function FooterCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h4 className="vh-label text-[#F3EFE6]/35">{title}</h4>
      <ul className="mt-4 space-y-3">
        {links.map((link) => (
          <li key={link.label}>
            <a href={link.href} className="text-[14px] text-[#F3EFE6]/60 transition-colors hover:text-[#F3EFE6]">{link.label}</a>
          </li>
        ))}
      </ul>
    </div>
  )
}
