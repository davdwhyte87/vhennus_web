import { ArrowRight, Check, MessageCircle, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../../auth/useAuthStore'
import { COMMUNITY_GROUP_LIST } from '../communityGroups'
import CommunityShell, { HouseRules, JoinButton } from '../components/CommunityShell'
import { usePageTitle } from '../usePageTitle'

/** Public hub listing every Vhennus Games group: /community. */
export default function CommunityPage() {
  usePageTitle('Community · Vhennus')
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn())

  return (
    <CommunityShell>
      <section aria-labelledby="community-title" className="px-5 pb-8 pt-12 text-center sm:px-8 sm:pb-14 sm:pt-24">
        <div className="mx-auto flex max-w-[860px] flex-col items-center gap-4 sm:gap-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#6e1fa3]/[0.08] px-3.5 py-1.5 text-[14px] font-semibold text-[#6e1fa3]">
            <Users size={16} aria-hidden="true" /> Community
          </span>
          <h1 id="community-title" className="text-[38px] font-light leading-[1.1] tracking-[-0.04em] sm:text-[64px] sm:leading-[1.05]">
            Find your people on Vhennus
          </h1>
          <p className="max-w-[620px] text-[16px] leading-[1.55] text-[#5e5668] sm:text-[19px]">
            Join the Vhennus Games community on WhatsApp and Facebook for tournament news, match-ups and help from other players.
          </p>
        </div>
      </section>

      <section aria-label="Community groups" className="px-5 sm:px-8">
        <ul className="mx-auto grid max-w-[1040px] gap-4 md:grid-cols-2 md:gap-6">
          {COMMUNITY_GROUP_LIST.map((g) => (
            <li key={g.platform} className="flex flex-col gap-6 rounded-3xl border border-[#e9e9ec] bg-white p-6 shadow-[0_8px_24px_rgba(18,10,22,0.05)] sm:p-8">
              <div className="flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl" style={{ background: g.tint, color: g.color }}>
                  <MessageCircle size={26} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[14px] font-semibold" style={{ color: g.color }}>{g.name} group</p>
                  <h2 className="text-[22px] font-semibold tracking-[-0.02em] sm:text-[24px]">
                    <Link to={g.path} className="hover:underline">{g.groupName}</Link>
                  </h2>
                </div>
              </div>
              <p className="text-[16px] leading-normal text-[#5e5668]">{g.summary}</p>
              <ul className="flex flex-col gap-3">
                {g.perks.map((p) => (
                  <li key={p} className="flex items-center gap-3 text-[15px] font-medium">
                    <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-[#f5f5f7] text-[#6e1fa3]">
                      <Check size={13} strokeWidth={3} aria-hidden="true" />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-3">
                <JoinButton group={g} label={`Join on ${g.name}`} dark className="w-full" />
                <Link to={g.path} className="text-center text-[13px] text-[#8e8496] hover:text-[#120a16]">
                  More about the {g.name} group
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <HouseRules title="Keep it friendly" variant="cards" />

      {!isLoggedIn && (
        <section aria-labelledby="cta-title" className="px-5 pt-14 sm:px-8 sm:pt-24">
          <div className="mx-auto flex max-w-[1040px] flex-col gap-6 rounded-3xl bg-gradient-to-r from-[#6e1fa3] to-[#a855f7] px-6 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:rounded-[28px] sm:p-12">
            <div>
              <h2 id="cta-title" className="text-[26px] font-light tracking-[-0.03em] sm:text-[34px]">Not on Vhennus yet?</h2>
              <p className="mt-2 text-[15px] leading-normal text-white/80 sm:text-[17px]">
                Create a free account to play games and enter tournaments.
              </p>
            </div>
            <Link
              to="/signup"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold text-[#120a16] hover:bg-[#f5f5f7]"
            >
              Create free account <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}
      <div className="h-14 sm:h-24" />
    </CommunityShell>
  )
}
