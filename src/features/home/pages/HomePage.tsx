import { useEffect, useState, type ReactNode } from 'react'
import {
  ArrowDown, ArrowRight, ArrowUpRight, Compass, Gamepad2, Globe, Heart, Layers, Menu, MessageCircle,
  Search, Share2, ShoppingBag, Sparkles, Store, Swords, Trophy, UserRound, Users, X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../auth/useAuthStore'
import vhennusLogo from '../../../assets/vlogosm.png'
import socialPhoto from '../../../assets/photos/social-friends.webp'
import businessPhoto from '../../../assets/photos/business-market.webp'
import gamingPhoto from '../../../assets/photos/gaming-mobile.webp'
import worldPhoto from '../../../assets/photos/world-city.webp'
import joinPhoto from '../../../assets/photos/join-community.webp'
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

const pillars = [
  { id: 'social', orb: 'vh-orb-social', icon: Users, kicker: 'Connect', title: 'Social Network', text: 'Build your digital identity, meet people across the world and grow communities around what you care about.' },
  { id: 'business', orb: 'vh-orb-business', icon: Store, kicker: 'Discover', title: 'Business & Products', text: 'Give your business a home on the planet. Showcase what you make and reach the people looking for it.' },
  { id: 'gaming', orb: 'vh-orb-gaming', icon: Gamepad2, kicker: 'Play', title: 'Mobile Gaming', text: 'Find games, challenge friends and play with people everywhere. Competition with no borders.' },
]

const journey = [
  { icon: UserRound, step: 'Connect', text: 'You meet someone new.' },
  { icon: Store, step: 'Discover', text: 'You find their business.' },
  { icon: ShoppingBag, step: 'Explore', text: 'You browse what they make.' },
  { icon: Gamepad2, step: 'Play', text: 'You challenge them to a game.' },
]

const reasons = [
  { icon: Layers, title: 'Many experiences, one place', text: 'Social, business and gaming live side by side — no jumping between disconnected apps.' },
  { icon: Users, title: 'People and brands, together', text: 'Businesses are part of the community, not interruptions to it. Discovery happens naturally.' },
  { icon: Globe, title: 'Global from day one', text: 'Every connection, product and game is open to a community that spans the world.' },
  { icon: Compass, title: 'Discovery through people', text: 'Find businesses and products through the people and communities you already trust.' },
  { icon: Trophy, title: 'Fun is part of the fabric', text: 'Play is built into the planet, giving people more reasons to meet, return and connect.' },
  { icon: Sparkles, title: 'A world that keeps growing', text: 'Vhennus is built to evolve, so the possibilities expand as the planet does.' },
]

/* ------------------------------------------------------------------ */

export default function HomePage() {
  const navigate = useNavigate()
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn())
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    document.querySelectorAll('.vh-reveal').forEach((el) => observer.observe(el))
    return () => { window.removeEventListener('scroll', onScroll); observer.disconnect() }
  }, [])

  const enter = () => navigate(isLoggedIn ? '/home/feeds' : '/signup')
  const login = () => navigate(isLoggedIn ? '/home/feeds' : '/login')

  return (
    <div className="vh min-h-screen overflow-x-hidden">
      {/* ---------------- NAV ---------------- */}
      <header className={`fixed inset-x-0 top-0 z-40 transition-[background,box-shadow,backdrop-filter] duration-300 ${scrolled || menuOpen ? 'bg-white/85 shadow-[0_1px_0_#eee3f2] backdrop-blur-xl' : ''}`}>
        <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-6 md:px-10">
          <a href="#top" className="flex items-center gap-3" aria-label="Vhennus home">
            <img src={vhennusLogo} alt="" className="h-[22px] w-auto" />
            <span className="text-[19px] font-medium tracking-[-0.02em]">Vhennus</span>
          </a>
          <nav className="hidden items-center gap-9 lg:flex">
            {NAV.map((l) => <a key={l.href} href={l.href} className="text-[15px] font-normal text-[#4a3d50] transition-colors hover:text-[var(--vh-violet)]">{l.label}</a>)}
          </nav>
          <div className="hidden items-center gap-6 lg:flex">
            <button onClick={login} className="border-0 bg-transparent text-[15px] font-normal text-[#4a3d50] transition-colors hover:text-[var(--vh-violet)]">{isLoggedIn ? 'Open app' : 'Log in'}</button>
            <PillButton onClick={enter}>Join Vhennus</PillButton>
          </div>
          <button className="grid size-10 place-items-center rounded-full border-0 bg-transparent lg:hidden" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {menuOpen && (
          <nav className="border-t border-[var(--vh-line)] bg-white px-6 pb-8 pt-4 lg:hidden">
            {NAV.map((l) => <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block border-b border-[var(--vh-line)] py-4 text-[22px] tracking-[-0.02em]">{l.label}</a>)}
            <div className="mt-6 flex gap-3">
              <PillButton onClick={enter}>Join Vhennus</PillButton>
              <PillButton variant="ghost" onClick={login}>{isLoggedIn ? 'Open app' : 'Log in'}</PillButton>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        {/* ---------------- HERO ---------------- */}
        <section className="vh-hero-wash relative">
          <div className="mx-auto grid min-h-[100svh] max-w-[1320px] items-center gap-6 px-6 pb-16 pt-[110px] md:px-10 lg:grid-cols-[1.2fr_.8fr] lg:gap-4 lg:pb-10 lg:pt-[96px]">
            <div className="relative z-10">
              <p className="vh-reveal mb-7 inline-flex items-center gap-2.5 rounded-full border border-[var(--vh-line)] bg-white/70 px-4 py-2 text-[13px] font-normal text-[var(--vh-indigo)]">
                <span className="size-1.5 rounded-full bg-[var(--vh-violet)]" /> A Web3 ecosystem
              </p>
              <h1 className="vh-display vh-reveal vh-d1 text-[clamp(46px,5.6vw,84px)]">
                <span className="lg:whitespace-nowrap">One digital planet.</span><br /><span className="vh-gradient-text lg:whitespace-nowrap">Endless possibilities.</span>
              </h1>
              <p className="vh-reveal vh-d2 mt-8 max-w-[540px] text-[19px] leading-[1.6] text-[var(--vh-muted)] md:text-[21px]">
                Vhennus brings people, businesses, products and play into one connected world — so every connection can lead somewhere new.
              </p>
              <div className="vh-reveal vh-d3 mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
                <PillButton onClick={enter} large>Join the ecosystem</PillButton>
                <a href="#about" className="group inline-flex items-center gap-2 text-[16px] font-normal text-[var(--vh-ink)]">
                  Explore the planet <ArrowDown size={17} className="transition-transform group-hover:translate-y-0.5" />
                </a>
              </div>
            </div>
            <div className="vh-reveal vh-d2 relative mx-auto w-full max-w-[620px]">
              <Planet />
            </div>
          </div>
        </section>

        {/* ---------------- MARQUEE ---------------- */}
        <div className="overflow-hidden border-y border-[var(--vh-line)] py-7" aria-hidden="true">
          <div className="vh-marquee flex w-max gap-14 whitespace-nowrap">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="flex gap-14">
                {['Connect', 'Discover', 'Play', 'Explore', 'A World of Connections', 'Where Everything Connects'].map((w) => (
                  <span key={w} className="flex items-center gap-14 text-[clamp(28px,3.4vw,44px)] font-light tracking-[-0.03em] text-[#d9c7e0]">
                    {w}<img src={vhennusLogo} alt="" className="h-4 w-auto opacity-60" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ---------------- ABOUT ---------------- */}
        <section id="about" className="mx-auto max-w-[1320px] px-6 pb-20 pt-28 md:px-10 md:pb-24 md:pt-40">
          <div className="grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-24">
            <div className="vh-reveal">
              <Eyebrow>About Vhennus</Eyebrow>
              <h2 className="vh-title text-[clamp(40px,5.4vw,76px)]">Not another app.<br />An entire world.</h2>
            </div>
            <div className="vh-reveal vh-d1 lg:pt-14">
              <p className="text-[22px] leading-[1.5] tracking-[-0.01em] text-[var(--vh-ink)] md:text-[26px]">
                Vhennus is a digital planet — a place where social life, business and entertainment share the same ground.
              </p>
              <p className="mt-7 max-w-[600px] text-[18px] leading-[1.7] text-[var(--vh-muted)]">
                Most of the internet keeps these experiences apart. You talk in one place, shop in another and play somewhere else. Vhennus brings them together, so the people you meet, the businesses you find and the games you play are all part of one connected environment.
              </p>
              <div className="mt-12 grid grid-cols-3 border-t border-[var(--vh-line)] pt-7">
                {['People', 'Businesses', 'Play'].map((w, i) => (
                  <div key={w} className={i ? 'border-l border-[var(--vh-line)] pl-5' : ''}>
                    <div className="text-[20px] tracking-[-0.02em] md:text-[24px]">{w}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- WORLD BANNER ---------------- */}
        <section className="mx-auto max-w-[1320px] px-6 pb-28 md:px-10 md:pb-36">
          <figure className="vh-reveal relative overflow-hidden rounded-[32px]">
            <img src={worldPhoto} alt="People gathered on a rooftop overlooking a city at dusk" loading="lazy" decoding="async" className="h-[420px] w-full object-cover md:h-[560px]" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,10,26,0)_35%,rgba(22,10,26,.82)_100%)]" />
            <div className="absolute inset-0 bg-[#561c69]/20 mix-blend-multiply" />
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-7 text-white md:flex-row md:items-end md:justify-between md:p-12">
              <p className="vh-title max-w-[620px] text-[clamp(34px,4.4vw,60px)]">A world of connections.</p>
              <p className="max-w-[360px] text-[17px] leading-[1.6] text-white/80">Millions of conversations, businesses and games — all on one planet.</p>
            </figcaption>
          </figure>
        </section>

        {/* ---------------- ECOSYSTEM ---------------- */}
        <section id="ecosystem" className="bg-[var(--vh-mist)] py-28 md:py-36">
          <div className="mx-auto max-w-[1320px] px-6 md:px-10">
            <div className="vh-reveal mb-14 flex flex-col justify-between gap-6 md:mb-20 md:flex-row md:items-end">
              <div>
                <Eyebrow>The Ecosystem</Eyebrow>
                <h2 className="vh-title text-[clamp(40px,5.4vw,76px)]">Many worlds.<br />One planet.</h2>
              </div>
              <p className="max-w-[400px] text-[18px] leading-[1.7] text-[var(--vh-muted)]">It starts with social, business and gaming — and the planet keeps growing, with new worlds on the way.</p>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {pillars.map((p, i) => (
                <a key={p.id} href={`#${p.id}`} className={`vh-reveal vh-d${i + 1} group flex min-h-[340px] flex-col rounded-[28px] md:min-h-[440px] bg-white p-8 transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-[0_40px_80px_-40px_rgba(115,37,141,.45)] md:p-10`}>
                  <div className="flex items-start justify-between">
                    <div className={`${p.orb} grid size-[76px] place-items-center rounded-full`}><p.icon size={28} className="text-white" strokeWidth={1.6} /></div>
                    <ArrowUpRight size={22} className="text-[var(--vh-muted)] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[var(--vh-violet)]" />
                  </div>
                  <div className="mt-auto">
                    <p className="text-[14px] font-normal text-[var(--vh-violet)]">{p.kicker}</p>
                    <h3 className="mt-2 text-[32px] font-light tracking-[-0.03em]">{p.title}</h3>
                    <p className="mt-4 text-[17px] leading-[1.65] text-[var(--vh-muted)]">{p.text}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- SOCIAL ---------------- */}
        <Feature
          id="social" eyebrow="Social Network"
          title={<>A world of<br />connections.</>}
          lead="Your profile is your place on the planet. From there, the whole world is within reach."
          points={['Create your digital identity and profile', 'Connect with people around the world', 'Share content and join communities', 'Discover the businesses and brands behind the people']}
          visual={<SocialVisual />}
        />

        {/* ---------------- BUSINESS ---------------- */}
        <Feature
          id="business" eyebrow="Business & Products" reverse
          title={<>Where customers<br />find you.</>}
          lead="Businesses don't sit outside the community — they're part of it. Show what you make to the people most likely to love it."
          points={['Establish your business presence', 'Showcase products and services', 'Reach new audiences across the planet', 'Connect directly with your customers']}
          visual={<BusinessVisual />}
        />

        {/* ---------------- GAMING ---------------- */}
        <Feature
          id="gaming" eyebrow="Mobile Gaming"
          title={<>Play without<br />borders.</>}
          lead="Fun, competition and friendship, all in one place. Your next opponent could be across the street or across the world."
          points={['Discover new mobile games', 'Play with people around the globe', 'Challenge your friends', 'Enjoy interactive experiences together']}
          visual={<GamingVisual />}
        />

        {/* ---------------- WHERE EVERYTHING CONNECTS ---------------- */}
        <section className="mx-auto max-w-[1320px] px-6 py-28 md:px-10 md:py-36">
          <div className="vh-reveal mx-auto max-w-[820px] text-center">
            <p className="mb-5 text-[14px] font-normal text-[var(--vh-violet)]">Where everything connects</p>
            <h2 className="vh-title text-[clamp(38px,5vw,68px)]">One conversation can open a whole world.</h2>
          </div>
          <div className="relative mt-20">
            <div className="vh-path-line absolute left-[12.5%] right-[12.5%] top-[38px] hidden h-px md:block" />
            <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
              {journey.map((j, i) => (
                <li key={j.step} className={`vh-reveal vh-d${Math.min(i, 3)} flex items-center gap-5 text-left md:flex-col md:text-center`}>
                  <div className="relative grid size-[76px] shrink-0 place-items-center rounded-full border border-[var(--vh-line)] bg-white vh-card-shadow">
                    <j.icon size={26} strokeWidth={1.5} className="text-[var(--vh-indigo)]" />
                  </div>
                  <div className="md:mt-6">
                    <div className="text-[24px] tracking-[-0.02em]">{j.step}</div>
                    <p className="mt-1 text-[16px] text-[var(--vh-muted)]">{j.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------- VISION ---------------- */}
        <section id="vision" className="vh-vision relative overflow-hidden text-white">
          <div className="vh-stars absolute inset-0" />
          <div className="relative mx-auto flex min-h-[860px] max-w-[1320px] flex-col items-center px-6 pt-32 text-center md:px-10 md:pt-40">
            <div className="vh-reveal">
              <p className="mb-6 text-[14px] font-normal text-[#e9d0f1]">Our Vision</p>
              <h2 className="vh-display mx-auto max-w-[1000px] text-[clamp(46px,7.4vw,108px)]">The future is<br />interconnected.</h2>
              <p className="mx-auto mt-9 max-w-[640px] text-[19px] leading-[1.7] text-white/70 md:text-[21px]">
                We're building a digital planet that brings more possibilities into one environment — a place where people and businesses can take part in the evolving digital world, together.
              </p>
            </div>
            <div className="vh-horizon pointer-events-none absolute left-1/2 top-[640px] aspect-square w-[1500px] -translate-x-1/2 rounded-full md:top-[600px]" />
            <div className="relative z-10 mt-auto mb-16 grid w-full max-w-[880px] grid-cols-2 gap-px overflow-hidden rounded-[22px] border border-white/15 bg-white/10 backdrop-blur-md md:grid-cols-4">
              {['Connect.', 'Discover.', 'Play.', 'Explore.'].map((w) => (
                <div key={w} className="bg-[#291132]/40 px-6 py-7 text-[22px] tracking-[-0.02em] md:text-[26px]">{w}</div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- WHY ---------------- */}
        <section id="why" className="mx-auto max-w-[1320px] px-6 py-28 md:px-10 md:py-40">
          <div className="vh-reveal mb-16 grid gap-6 md:mb-24 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <Eyebrow>Why Vhennus</Eyebrow>
              <h2 className="vh-title text-[clamp(40px,5.4vw,76px)]">Better when it's<br />all connected.</h2>
            </div>
            <p className="max-w-[460px] text-[18px] leading-[1.7] text-[var(--vh-muted)] lg:justify-self-end">When people, businesses and play share one environment, every part makes the others more valuable.</p>
          </div>
          <div className="grid gap-x-12 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map((r, i) => (
              <div key={r.title} className={`vh-reveal vh-d${i % 3} border-t border-[var(--vh-line)] pt-8`}>
                <r.icon size={28} strokeWidth={1.4} className="text-[var(--vh-violet)]" />
                <h3 className="mt-6 text-[24px] font-light tracking-[-0.025em]">{r.title}</h3>
                <p className="mt-3 text-[17px] leading-[1.65] text-[var(--vh-muted)]">{r.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- JOIN ---------------- */}
        <section id="join" className="px-4 pb-6 md:px-6">
          <div className="vh-join vh-reveal relative mx-auto max-w-[1400px] overflow-hidden rounded-[36px] px-7 py-20 text-white md:px-16 md:py-28">
            <img src={vhennusLogo} alt="" className="pointer-events-none absolute -right-16 -top-10 w-[420px] opacity-[0.12] brightness-0 invert md:w-[560px]" />
            <div className="relative grid items-center gap-14 lg:grid-cols-[1.25fr_.75fr]">
            <div className="max-w-[860px]">
              <p className="mb-6 text-[14px] font-normal text-white/70">Join the Ecosystem</p>
              <h2 className="vh-display text-[clamp(44px,6.6vw,96px)]">Your world.<br />Your community.<br />Your possibilities.</h2>
              <p className="mt-8 max-w-[560px] text-[19px] leading-[1.65] text-white/80">Claim your place on the planet. Whether you're here to meet people, grow a business or just play, there's room for you.</p>
              <div className="mt-11 flex flex-wrap gap-4">
                <button onClick={enter} className="group inline-flex items-center gap-3 rounded-full border-0 bg-white px-8 py-[18px] text-[16px] font-medium text-[var(--vh-indigo)] transition-transform hover:-translate-y-0.5">
                  Create your account <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </button>
                <button onClick={login} className="inline-flex items-center rounded-full border border-white/40 bg-transparent px-8 py-[18px] text-[16px] font-normal text-white transition-colors hover:bg-white/10">
                  {isLoggedIn ? 'Open the app' : 'Log in'}
                </button>
              </div>
            </div>
            <div className="relative mx-auto hidden w-full max-w-[400px] lg:block">
              <img src={joinPhoto} alt="Friends taking a selfie together in a city square" loading="lazy" decoding="async" className="aspect-[4/5] w-full rounded-[28px] border border-white/20 object-cover shadow-[0_40px_80px_-30px_rgba(22,10,26,.8)]" />
              <div className="vh-chip vh-float absolute -left-10 bottom-10 flex items-center gap-3 rounded-full py-2 pl-2 pr-4 text-[var(--vh-ink)]">
                <div className="flex -space-x-2.5"><Avatar cls="vh-orb-social" size="size-8" /><Avatar cls="vh-orb-business" size="size-8" /><Avatar cls="vh-orb-gaming" size="size-8" /></div>
                <span className="text-[13px] font-normal">Your community is here</span>
              </div>
            </div>
            </div>
            <div className="relative mt-16 grid gap-4 md:mt-24 md:grid-cols-3">
              {[
                { t: 'For people', d: 'Build your identity, find your communities and connect worldwide.', i: Users },
                { t: 'For businesses', d: 'Set up your presence and put your products in front of new audiences.', i: Store },
                { t: 'For players', d: 'Discover games and challenge friends wherever they are.', i: Gamepad2 },
              ].map((c) => (
                <div key={c.t} className="rounded-[22px] border border-white/15 bg-white/[0.07] p-7 backdrop-blur-md">
                  <c.i size={22} strokeWidth={1.5} />
                  <div className="mt-5 text-[21px] tracking-[-0.02em]">{c.t}</div>
                  <p className="mt-2 text-[15px] leading-[1.6] text-white/70">{c.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ---------------- FOOTER ---------------- */}
      <footer className="mx-auto max-w-[1320px] px-6 pb-10 pt-20 md:px-10">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <a href="#top" className="flex items-center gap-3" aria-label="Back to top">
              <img src={vhennusLogo} alt="Vhennus logo" className="h-[24px] w-auto" />
              <span className="text-[21px] font-medium tracking-[-0.02em]">Vhennus</span>
            </a>
            <p className="mt-6 max-w-[320px] text-[17px] leading-[1.6] text-[var(--vh-muted)]">One digital planet. Endless possibilities.</p>
          </div>
          <FooterCol title="Explore" links={[
            { label: 'About', href: '#about' }, { label: 'Ecosystem', href: '#ecosystem' }, { label: 'Social Network', href: '#social' },
            { label: 'Business & Products', href: '#business' }, { label: 'Gaming', href: '#gaming' }, { label: 'Our Vision', href: '#vision' },
          ]} />
          <FooterCol title="Community" links={SOCIAL_LINKS} />
          <div>
            <h4 className="mb-5 text-[14px] font-medium text-[var(--vh-ink)]">Contact</h4>
            <a href={CONTACT_EMAIL.startsWith('[') ? '#' : `mailto:${CONTACT_EMAIL}`} className="text-[16px] text-[var(--vh-muted)] transition-colors hover:text-[var(--vh-violet)]">{CONTACT_EMAIL}</a>
            <div className="mt-8 flex flex-wrap gap-3">
              <PillButton onClick={enter}>Join Vhennus</PillButton>
            </div>
          </div>
        </div>
        <div className="mt-20 flex flex-col gap-5 border-t border-[var(--vh-line)] pt-8 text-[14px] text-[var(--vh-muted)] md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} Vhennus. All rights reserved.</span>
          <div className="flex flex-wrap gap-x-7 gap-y-2">
            {LEGAL_LINKS.map((l) => <a key={l.label} href={l.href} className="transition-colors hover:text-[var(--vh-violet)]">{l.label}</a>)}
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ================================================================== */

function PillButton({ children, onClick, variant = 'solid', large = false }: { children: ReactNode; onClick: () => void; variant?: 'solid' | 'ghost'; large?: boolean }) {
  const size = large ? 'px-8 py-[18px] text-[16px]' : 'px-6 py-3 text-[15px]'
  const look = variant === 'solid'
    ? 'border-0 bg-[var(--vh-indigo)] text-white hover:bg-[#73258d] shadow-[0_14px_30px_-14px_rgba(115,37,141,.8)]'
    : 'border border-[var(--vh-line)] bg-white text-[var(--vh-ink)] hover:border-[var(--vh-indigo)]'
  return (
    <button onClick={onClick} className={`group inline-flex items-center gap-2.5 rounded-full font-normal transition-[background,border,transform] duration-300 hover:-translate-y-0.5 ${size} ${look}`}>
      {children}
      {variant === 'solid' && <ArrowRight size={large ? 18 : 16} className="transition-transform group-hover:translate-x-0.5" />}
    </button>
  )
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="mb-6 text-[14px] font-normal text-[var(--vh-violet)]">{children}</p>
}

function FooterCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h4 className="mb-5 text-[14px] font-medium text-[var(--vh-ink)]">{title}</h4>
      <ul className="space-y-3">
        {links.map((l) => <li key={l.label}><a href={l.href} className="text-[16px] text-[var(--vh-muted)] transition-colors hover:text-[var(--vh-violet)]">{l.label}</a></li>)}
      </ul>
    </div>
  )
}

function Feature({ id, eyebrow, title, lead, points, visual, reverse = false }: {
  id: string; eyebrow: string; title: ReactNode; lead: string; points: string[]; visual: ReactNode; reverse?: boolean
}) {
  return (
    <section id={id} className="mx-auto max-w-[1320px] scroll-mt-20 px-6 py-24 md:px-10 md:py-32">
      <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
        <div className={`vh-reveal ${reverse ? 'lg:order-2' : ''}`}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="vh-title text-[clamp(40px,5vw,72px)]">{title}</h2>
          <p className="mt-7 max-w-[500px] text-[19px] leading-[1.65] text-[var(--vh-muted)]">{lead}</p>
          <ul className="mt-10 max-w-[500px] border-t border-[var(--vh-line)]">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-4 border-b border-[var(--vh-line)] py-4 text-[17px]">
                <span className="size-1.5 shrink-0 rounded-full bg-[var(--vh-violet)]" />{p}
              </li>
            ))}
          </ul>
        </div>
        <div className={`vh-reveal vh-d1 ${reverse ? 'lg:order-1' : ''}`}>{visual}</div>
      </div>
    </section>
  )
}

/* ---------------- Illustrations (pure SVG / HTML, no stock imagery) ---------------- */

function Planet() {
  return (
    <div className="relative aspect-square w-full">
      <svg viewBox="0 0 600 600" className="vh-float absolute inset-0 size-full" role="img" aria-label="The Vhennus digital planet, surrounded by orbits connecting people, businesses and games">
        <defs>
          <radialGradient id="vh-sphere" cx="36%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#daa9ea" />
            <stop offset="28%" stopColor="#912fb1" />
            <stop offset="60%" stopColor="#912fb1" />
            <stop offset="100%" stopColor="#160a1a" />
          </radialGradient>
          <radialGradient id="vh-glow" cx="50%" cy="50%" r="50%">
            <stop offset="55%" stopColor="#af47d2" stopOpacity=".35" />
            <stop offset="100%" stopColor="#af47d2" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="vh-rim" cx="70%" cy="78%" r="45%">
            <stop offset="0%" stopColor="#c578de" stopOpacity=".7" />
            <stop offset="100%" stopColor="#c578de" stopOpacity="0" />
          </radialGradient>
          <clipPath id="vh-clip"><circle cx="300" cy="300" r="168" /></clipPath>
          <linearGradient id="vh-orbit" x1="0" x2="1">
            <stop offset="0%" stopColor="#912fb1" stopOpacity=".05" />
            <stop offset="50%" stopColor="#af47d2" stopOpacity=".55" />
            <stop offset="100%" stopColor="#c578de" stopOpacity=".05" />
          </linearGradient>
        </defs>

        <circle cx="300" cy="300" r="250" fill="url(#vh-glow)" />

        {/* back half of orbits */}
        <g fill="none" stroke="url(#vh-orbit)" strokeWidth="1.2">
          <ellipse cx="300" cy="300" rx="275" ry="78" transform="rotate(-18 300 300)" />
          <ellipse cx="300" cy="300" rx="240" ry="120" transform="rotate(28 300 300)" strokeDasharray="2 6" />
        </g>

        <circle cx="300" cy="300" r="168" fill="url(#vh-sphere)" />
        <circle cx="300" cy="300" r="168" fill="url(#vh-rim)" />

        {/* grid + network on the sphere */}
        <g clipPath="url(#vh-clip)">
          <g className="vh-spin" fill="none" stroke="#fff" strokeOpacity=".13" strokeWidth="1">
            {[40, 80, 120, 160].map((rx) => <ellipse key={rx} cx="300" cy="300" rx={rx} ry="168" />)}
          </g>
          <g fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="1">
            {[-120, -60, 0, 60, 120].map((dy) => <ellipse key={dy} cx="300" cy={300 + dy} rx={Math.sqrt(168 * 168 - dy * dy)} ry={18} />)}
          </g>
          <g stroke="#f1e2f5" strokeOpacity=".45" strokeWidth="1">
            <path d="M232 214 L318 248 L392 210 M318 248 L296 336 L212 318 M296 336 L388 362 L392 210 M212 318 L232 214 M388 362 L340 430 L250 410 L212 318" fill="none" />
          </g>
          <g fill="#fff">
            {[[232, 214], [318, 248], [392, 210], [296, 336], [212, 318], [388, 362], [340, 430], [250, 410]].map(([x, y], i) => (
              <circle key={i} className="vh-pulse" cx={x} cy={y} r={i % 3 === 0 ? 4 : 2.6} />
            ))}
          </g>
        </g>

        {/* front half of orbits + satellites */}
        <g fill="none" strokeWidth="1.4">
          <path id="vh-o1" d="M25 300 A275 78 0 0 0 575 300" transform="rotate(-18 300 300)" stroke="url(#vh-orbit)" />
          <path id="vh-o2" d="M60 300 A240 120 0 0 0 540 300" transform="rotate(28 300 300)" stroke="url(#vh-orbit)" strokeDasharray="2 6" />
        </g>
        <g transform="rotate(-18 300 300)">
          <circle r="7" fill="#af47d2">
            <animateMotion dur="14s" repeatCount="indefinite" path="M25 300 A275 78 0 1 0 575 300 A275 78 0 1 0 25 300" />
          </circle>
        </g>
        <g transform="rotate(28 300 300)">
          <circle r="5.5" fill="#c578de">
            <animateMotion dur="19s" repeatCount="indefinite" path="M540 300 A240 120 0 1 0 60 300 A240 120 0 1 0 540 300" />
          </circle>
        </g>
      </svg>

      {/* floating labels */}
      <PlanetChip className="vh-float-slow left-[2%] top-[18%]" dot="bg-[#912fb1]" icon={<Users size={15} />} label="Connect" sub="People & communities" />
      <PlanetChip className="vh-float-late right-[0%] top-[40%]" dot="bg-[#af47d2]" icon={<Store size={15} />} label="Discover" sub="Businesses & products" />
      <PlanetChip className="vh-float left-[10%] bottom-[12%]" dot="bg-[#c578de]" icon={<Gamepad2 size={15} />} label="Play" sub="Games, worldwide" />
    </div>
  )
}

function PlanetChip({ className, icon, label, sub, dot }: { className: string; icon: ReactNode; label: string; sub: string; dot: string }) {
  return (
    <div className={`vh-chip absolute flex items-center gap-3 rounded-2xl py-2.5 pl-2.5 pr-4 ${className}`}>
      <span className={`grid size-9 place-items-center rounded-xl text-white ${dot}`}>{icon}</span>
      <span className="leading-tight">
        <span className="block text-[14px] font-medium text-[var(--vh-ink)]">{label}</span>
        <span className="hidden text-[12px] text-[var(--vh-muted)] sm:block">{sub}</span>
      </span>
    </div>
  )
}

function Avatar({ cls, size = 'size-10' }: { cls: string; size?: string }) {
  return <span className={`${size} ${cls} inline-block shrink-0 rounded-full ring-2 ring-white`} />
}

function PhotoPanel({ src, alt, children }: { src: string; alt: string; children: ReactNode }) {
  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-[32px]">
        <img src={src} alt={alt} loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,10,26,0)_45%,rgba(22,10,26,.55)_100%)]" />
      </div>
      {children}
    </div>
  )
}

function SocialVisual() {
  return (
    <PhotoPanel src={socialPhoto} alt="Friends outdoors looking at their phones together">
      {/* profile card */}
      <div className="vh-card-shadow absolute bottom-5 left-5 w-[64%] max-w-[300px] rounded-[22px] bg-white p-4 sm:p-5 lg:-left-10 lg:bottom-10">
        <div className="h-14 rounded-2xl bg-[linear-gradient(120deg,#561c69,#af47d2_60%,#c578de)]" />
        <div className="-mt-6 flex items-end justify-between px-1">
          <Avatar cls="vh-orb-social" size="size-12" />
          <span className="rounded-full bg-[var(--vh-indigo)] px-3.5 py-1.5 text-[12px] text-white">Connect</span>
        </div>
        <div className="mt-3 space-y-1.5 px-1"><div className="vh-skel h-2.5 w-1/2" /><div className="vh-skel h-2 w-3/4" /></div>
        <div className="mt-3 flex flex-wrap gap-1.5 px-1">
          {['Community', 'Creator'].map((t) => <span key={t} className="rounded-full bg-[var(--vh-mist)] px-2.5 py-0.5 text-[11px] text-[var(--vh-indigo)]">{t}</span>)}
        </div>
      </div>
      <div className="vh-chip vh-float absolute right-5 top-5 flex items-center gap-3 rounded-full py-2 pl-2 pr-4 lg:-right-6 lg:top-10">
        <div className="flex -space-x-2.5"><Avatar cls="vh-orb-social" size="size-8" /><Avatar cls="vh-orb-business" size="size-8" /><Avatar cls="vh-orb-gaming" size="size-8" /></div>
        <span className="text-[13px] font-normal">New connections</span>
      </div>
      <div className="vh-chip vh-float-late absolute right-5 bottom-5 hidden items-center gap-4 rounded-full px-4 py-2.5 text-[var(--vh-muted)] sm:flex lg:bottom-10">
        <Heart size={16} className="text-[var(--vh-violet)]" /><MessageCircle size={16} /><Share2 size={16} />
      </div>
    </PhotoPanel>
  )
}

function BusinessVisual() {
  const tiles = [
    'bg-[radial-gradient(circle_at_35%_30%,#f1e2f5,#af47d2)]',
    'bg-[radial-gradient(circle_at_35%_30%,#f6ebf9,#912fb1)]',
  ]
  return (
    <PhotoPanel src={businessPhoto} alt="Customers visiting a small outdoor food stall">
      <div className="vh-card-shadow absolute bottom-5 right-5 w-[66%] max-w-[310px] rounded-[22px] bg-white p-4 sm:p-5 lg:-right-10 lg:bottom-10">
        <div className="flex items-center gap-3">
          <div className="vh-orb-business grid size-11 shrink-0 place-items-center rounded-xl"><Store size={18} className="text-white" strokeWidth={1.6} /></div>
          <div className="flex-1 space-y-1.5"><div className="vh-skel h-2.5 w-3/5" /><div className="vh-skel h-2 w-2/5" /></div>
          <span className="rounded-full border border-[var(--vh-line)] px-3 py-1.5 text-[12px]">Follow</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {tiles.map((t, i) => (
            <div key={i} className="rounded-xl bg-[var(--vh-mist)] p-2.5">
              <div className="grid h-16 place-items-center rounded-lg bg-white">
                <div className={`${t} ${i ? 'size-8 rounded-lg' : 'size-9 rounded-full'} shadow-[0_10px_20px_-8px_rgba(115,37,141,.5)]`} />
              </div>
              <div className="mt-2 flex items-center justify-between"><div className="vh-skel h-2 w-1/2" /><ArrowUpRight size={12} className="text-[var(--vh-muted)]" /></div>
            </div>
          ))}
        </div>
      </div>
      <div className="vh-chip vh-float-slow absolute left-5 top-5 flex items-center gap-2.5 rounded-full px-4 py-2.5 lg:-left-8 lg:top-10">
        <Search size={15} className="text-[var(--vh-violet)]" /><span className="text-[13px]">Discovered through your community</span>
      </div>
    </PhotoPanel>
  )
}

function GamingVisual() {
  return (
    <PhotoPanel src={gamingPhoto} alt="A player holding a phone sideways, playing a mobile game">
      <div className="absolute bottom-5 left-5 w-[68%] max-w-[320px] rounded-[22px] border border-white/15 bg-[#291132]/70 p-5 text-white shadow-[0_30px_60px_-25px_rgba(22,10,26,.8)] backdrop-blur-xl lg:-left-10 lg:bottom-10">
        <div className="flex items-center justify-between text-[12px] text-white/60"><span className="inline-flex items-center gap-1.5"><Swords size={14} /> Challenge</span><span className="inline-flex items-center gap-1.5"><Globe size={13} /> Worldwide</span></div>
        <div className="mt-5 flex items-center justify-between px-1">
          <Avatar cls="vh-orb-social" size="size-12" />
          <span className="text-[28px] font-light tracking-[-0.04em] text-white/80">vs</span>
          <Avatar cls="vh-orb-gaming" size="size-12" />
        </div>
        <div className="mt-5 rounded-full bg-white py-2.5 text-center text-[13px] font-medium text-[var(--vh-indigo)]">Play now</div>
      </div>
      <div className="vh-chip vh-float-late absolute right-5 top-5 flex items-center gap-2.5 rounded-full px-4 py-2.5 lg:-right-6 lg:top-10">
        <Trophy size={15} className="text-[var(--vh-violet)]" /><span className="text-[13px]">Challenge sent</span>
      </div>
    </PhotoPanel>
  )
}
