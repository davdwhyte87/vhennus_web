import { ArrowRight, MessageCircle, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { COMMUNITY_GROUPS, type CommunityGroup, type CommunityPlatform } from '../communityGroups'
import CommunityShell, { HouseRules, JoinButton } from '../components/CommunityShell'
import { usePageTitle } from '../usePageTitle'

/** Public page for one Vhennus Games group: /community/whatsapp or /community/facebook. */
export default function CommunityGroupPage({ platform }: { platform: CommunityPlatform }) {
  const group = COMMUNITY_GROUPS[platform]
  const other = COMMUNITY_GROUPS[platform === 'whatsapp' ? 'facebook' : 'whatsapp']
  usePageTitle(`${group.headline} · Vhennus`)

  return (
    <CommunityShell>
      {/* Hero */}
      <section
        aria-labelledby="group-title"
        className="px-5 pb-12 pt-10 sm:px-8 sm:pb-24 sm:pt-[88px]"
        style={{ background: `linear-gradient(180deg, ${group.tint} 0%, #ffffff 100%)` }}
      >
        <div className="mx-auto grid max-w-[1040px] items-center gap-9 lg:grid-cols-[1fr_420px] lg:gap-16">
          <div className="flex flex-col items-start gap-4 sm:gap-[22px]">
            <span
              className="inline-flex items-center gap-2 rounded-full border bg-white px-3.5 py-1.5 text-[14px] font-semibold"
              style={{ color: group.color, borderColor: `${group.color}40` }}
            >
              <MessageCircle size={16} aria-hidden="true" /> {group.name} group
            </span>
            <h1 id="group-title" className="text-[38px] font-light leading-[1.1] tracking-[-0.04em] sm:text-[58px] sm:leading-[1.04]">
              {group.headline}
            </h1>
            <p className="max-w-[560px] text-[16px] leading-[1.55] text-[#5e5668] sm:text-[19px]">{group.intro}</p>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
              <JoinButton group={group} className="w-full sm:w-auto" />
              <span className="text-[14px] text-[#8e8496]">Free · Opens {group.name}</span>
            </div>
          </div>
          {platform === 'whatsapp' ? <ChatPreview group={group} /> : <PostPreview />}
        </div>
      </section>

      {/* What you get */}
      <section aria-labelledby="benefits-title" className="px-5 pt-12 sm:px-8 sm:pt-24">
        <div className="mx-auto max-w-[1040px]">
          <h2 id="benefits-title" className="text-center text-[28px] font-light tracking-[-0.03em] sm:text-[40px]">
            What you get in the group
          </h2>
          <ul className="mt-5 grid gap-3 sm:mt-8 md:grid-cols-3 md:gap-5">
            {group.benefits.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex flex-col gap-3.5 rounded-[20px] border border-[#e9e9ec] p-7">
                <span className="grid size-12 place-items-center rounded-[14px]" style={{ background: group.tint, color: group.color }}>
                  <Icon size={22} aria-hidden="true" />
                </span>
                <p className="text-[19px] font-semibold tracking-[-0.01em]">{title}</p>
                <p className="text-[15px] leading-normal text-[#5e5668]">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How to join */}
      <section aria-labelledby="steps-title" className="px-5 pt-12 sm:px-8 sm:pt-24">
        <div className="mx-auto flex max-w-[1040px] flex-col items-center gap-5 sm:gap-8">
          <h2 id="steps-title" className="text-center text-[28px] font-light tracking-[-0.03em] sm:text-[40px]">
            Join in three taps
          </h2>
          <ol className="grid w-full gap-3 rounded-3xl bg-[#f5f5f7] p-5 sm:p-8 md:grid-cols-3 md:gap-5">
            {group.steps.map((step, i) => (
              <li key={step.title} className="flex gap-3.5 md:flex-col">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#120a16] text-[15px] font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <p className="text-[17px] font-semibold tracking-[-0.01em]">{step.title}</p>
                  <p className="mt-1 text-[15px] leading-normal text-[#5e5668]">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <JoinButton group={group} className="w-full sm:w-auto" />
        </div>
      </section>

      <HouseRules />

      {/* The other group */}
      <section aria-labelledby="other-title" className="px-5 pb-12 pt-10 sm:px-8 sm:pb-24 sm:pt-[72px]">
        <div className="mx-auto flex max-w-[1040px] flex-col gap-[18px] rounded-3xl border border-[#e9e9ec] p-6 sm:flex-row sm:items-center sm:gap-6 sm:px-8 sm:py-7">
          <span className="grid size-[52px] shrink-0 place-items-center rounded-2xl" style={{ background: other.tint, color: other.color }}>
            <MessageCircle size={24} aria-hidden="true" />
          </span>
          <div className="flex-1">
            <h2 id="other-title" className="text-[19px] font-semibold tracking-[-0.01em]">
              Also on {other.name}
            </h2>
            <p className="mt-1 text-[15px] leading-normal text-[#5e5668]">
              {other.platform === 'facebook'
                ? 'Prefer longer posts and highlights? Join Vhennus Games Community on Facebook too.'
                : 'Want instant tournament alerts? Join Vhennus Games Community on WhatsApp too.'}
            </p>
          </div>
          <Link
            to={other.path}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#e9e9ec] px-[22px] py-3 text-[15px] font-semibold hover:bg-[#f5f5f7]"
          >
            {other.platform === 'facebook' ? 'Visit the Facebook group' : 'Join the WhatsApp group'}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </CommunityShell>
  )
}

/** Illustrative group chat (sample messages, not live data). */
function ChatPreview({ group }: { group: CommunityGroup }) {
  const messages: { who?: string; color?: string; text: string }[] = [
    { who: 'Vhennus Admin', color: group.color, text: 'New tournament open: Golden Rush Weekend Cup. 3 attempts each, ends Sunday night.' },
    { who: 'Tunde', color: '#e0732c', text: 'Let’s go! What’s the top score right now?' },
    { text: 'Joined. Going for the top 3' },
    { who: 'Vhennus Admin', color: group.color, text: 'Leaderboard is live. Winners announced here on Monday.' },
  ]
  return (
    <figure aria-hidden="true" className="overflow-hidden rounded-3xl bg-[#f0ece4] shadow-[0_20px_48px_rgba(18,10,22,0.10)]">
      <div className="flex items-center gap-3 bg-white px-4 py-3.5">
        <span className="grid size-9 place-items-center rounded-full" style={{ background: group.tint, color: group.color }}>
          <MessageCircle size={17} />
        </span>
        <div>
          <p className="text-[15px] font-semibold">Vhennus Games Community</p>
          <p className="text-[12px] text-[#8e8496]">Group · players &amp; admins</p>
        </div>
      </div>
      <div className="flex flex-col gap-2.5 p-4 pb-5">
        {messages.map((m) =>
          m.who ? (
            <div key={m.text} className="max-w-[85%] self-start rounded-[14px] bg-white px-3 py-2">
              <p className="text-[12px] font-semibold" style={{ color: m.color }}>{m.who}</p>
              <p className="mt-0.5 text-[14px] leading-[1.4]">{m.text}</p>
            </div>
          ) : (
            <p key={m.text} className="max-w-[85%] self-end rounded-[14px] bg-[#d9fdd3] px-3 py-2 text-[14px] leading-[1.4]">
              {m.text}
            </p>
          ),
        )}
      </div>
    </figure>
  )
}

/** Illustrative group post (sample content, not live data). */
function PostPreview() {
  return (
    <figure aria-hidden="true" className="flex flex-col gap-3.5 rounded-3xl border border-[#e9e9ec] bg-white p-5 shadow-[0_20px_48px_rgba(18,10,22,0.10)]">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-[#6e1fa3] text-[17px] font-semibold text-white">V</span>
        <div>
          <p className="text-[15px] font-semibold">Vhennus Admin</p>
          <p className="text-[12px] text-[#8e8496]">Vhennus Games Community · 2h</p>
        </div>
      </div>
      <p className="text-[15px] leading-normal">
        Weekend Cup results are in! Huge congrats to our top 3 runners. Next tournament opens Friday. Who’s in?
      </p>
      <div className="flex h-[190px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-br from-[#f6b73c] to-[#c2410c] text-white">
        <Trophy size={44} />
        <p className="text-[13px] font-semibold tracking-[0.08em]">WEEKEND CUP · TOP 3</p>
      </div>
      <div className="flex gap-5 text-[13px] font-medium text-[#5e5668]">
        <span>48 likes</span>
        <span>21 comments</span>
      </div>
    </figure>
  )
}
