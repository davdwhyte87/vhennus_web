import { useEffect, useState } from 'react'
import { Check, Download, Loader2 } from 'lucide-react'
import { adminTournamentReferralsAPI, apiError, type ReferralsResp, type Referrer } from '../../games/api.ts'
import { fmtScore, ordinal } from '../../games/components/gameUi.tsx'

const fmtWhen = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const initial = (r: { name?: string | null; user_name: string }) => (r.name || r.user_name).charAt(0).toUpperCase()

/** CSV with one line per referred friend, so it can be sorted and totalled in a spreadsheet. */
function toCsv(data: ReferralsResp): string {
  const q = (v: string | number | null | undefined) => {
    const s = v === null || v === undefined ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const lines = [['referrer', 'referrer_joined', 'referrer_played', 'friend', 'account', 'joined_at', 'runs', 'best_score', 'counts'].join(',')]
  for (const r of data.referrers)
    for (const f of r.friends)
      lines.push(
        [r.user_name, r.joined, r.played, f.user_name, f.is_new ? 'new' : 'existing', f.joined_at, f.runs, f.best_score ?? '', f.counts ? 'yes' : 'no']
          .map(q)
          .join(','),
      )
  return lines.join('\n')
}

/**
 * Admin: who invited players to one tournament. A friend counts once they joined through an
 * invite link and played at least one run. Admins decide any rewards.
 */
export default function TournamentReferralsPanel({ tournamentId, title }: { tournamentId: string; title: string }) {
  const [data, setData] = useState<ReferralsResp | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    setData(null)
    setError(null)
    adminTournamentReferralsAPI(tournamentId)
      .then((r) => {
        if (!alive) return
        setData(r.data ?? null)
        setSelected(r.data?.referrers[0]?.user_name ?? null)
      })
      .catch((e) => alive && setError(apiError(e, 'Could not load referrals')))
    return () => {
      alive = false
    }
  }, [tournamentId])

  const exportCsv = () => {
    if (!data) return
    const blob = new Blob([toCsv(data)], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `referrals-${title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  if (error) return <p className="border-t border-[#e9e9ec] px-5 py-4 text-[14px] text-[#b3261e]">{error}</p>
  if (!data)
    return (
      <div className="flex items-center gap-2 border-t border-[#e9e9ec] px-5 py-4 text-[14px] text-[#5e5668]">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading referrals…
      </div>
    )

  const sel: Referrer | undefined = data.referrers.find((r) => r.user_name === selected)
  const { summary } = data

  return (
    <div className="flex flex-col gap-[18px] border-t border-[#e9e9ec] bg-[#faf9fb] p-5">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[260px] flex-1">
          <h3 className="text-[18px] font-bold">Referrals</h3>
          <p className="mt-1 text-[13px] leading-[1.45] text-[#4f4659]">
            Players in this tournament who invited friends. A friend counts once they join through the link and play at least one run.
          </p>
        </div>
        {data.referrers.length > 0 && (
          <button
            type="button"
            onClick={exportCsv}
            className="flex h-10 items-center gap-1.5 rounded-full border border-[#e9e9ec] bg-white px-4 text-[13px] font-semibold"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['Players who invited', summary.referrers],
          ['Friends who joined', summary.joined],
          ['Friends who played (count)', summary.played],
          ['New to Vhennus', summary.new_accounts],
        ].map(([label, value], i) => (
          <div key={i} className="rounded-[18px] border border-[#e9e9ec] bg-white px-4 py-3.5">
            <p className="text-[12px] font-semibold text-[#6b6275]">{label}</p>
            <p className={`mt-0.5 text-[26px] font-bold ${i === 2 ? 'text-[#6e1fa3]' : ''}`}>{value}</p>
          </div>
        ))}
      </div>

      {data.referrers.length === 0 ? (
        <p className="rounded-[18px] border border-[#e9e9ec] bg-white px-5 py-6 text-[14px] text-[#5e5668]">
          No one has joined through an invite link yet.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-[16px] border border-[#e9e9ec] bg-white">
            <table className="w-full min-w-[860px] text-left text-[14px]">
              <thead className="bg-[#faf9fb] text-[12px] text-[#6b6275]">
                <tr>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Referrer</th>
                  <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">Friends joined</th>
                  <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">Played (counts)</th>
                  <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">Joined, not played</th>
                  <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">New</th>
                  <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">Existing</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Latest invite</th>
                  <th scope="col" className="px-3.5 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {data.referrers.map((r) => {
                  const on = r.user_name === selected
                  const notPlayed = r.joined - r.played
                  return (
                    <tr key={r.user_name} className={`border-t border-[#e9e9ec] ${on ? 'bg-[#f4eefb]' : ''}`}>
                      <th scope="row" className="px-3.5 py-2.5 font-normal">
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-[#e9dcf6] text-[13px] font-bold text-[#6e1fa3]">
                            {initial(r)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{r.name || r.user_name}</p>
                            <p className="truncate text-[12px] text-[#6b6275]">@{r.user_name}</p>
                          </div>
                        </div>
                      </th>
                      <td className="px-3.5 py-2.5 text-right">{r.joined}</td>
                      <td className="px-3.5 py-2.5 text-right font-bold">{r.played}</td>
                      <td className="px-3.5 py-2.5 text-right">
                        {notPlayed > 0 && r.played * 2 < r.joined ? (
                          <span className="rounded-full bg-[#fdf3e2] px-2.5 py-1 text-[12px] font-bold text-[#8a5300]">{notPlayed} not played yet</span>
                        ) : (
                          notPlayed
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right">{r.new_accounts}</td>
                      <td className="px-3.5 py-2.5 text-right">{r.existing_accounts}</td>
                      <td className="px-3.5 py-2.5 text-[#4f4659]">{fmtWhen(r.latest_invite_at)}</td>
                      <td className="px-3.5 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(r.user_name)}
                          aria-pressed={on}
                          aria-label={`Show friends invited by ${r.name || r.user_name}`}
                          className={`h-[34px] rounded-full border px-3 text-[12px] font-semibold ${
                            on ? 'border-[#120a16] bg-[#120a16] text-white' : 'border-[#e9e9ec] bg-white'
                          }`}
                        >
                          {on ? 'Showing' : 'View'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {sel && (
            <div className="flex flex-col gap-3 rounded-[20px] border border-[#e9e9ec] bg-white p-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#6e1fa3] text-[14px] font-bold text-white">{initial(sel)}</span>
                <div>
                  <p className="text-[15px] font-bold">
                    Friends invited by {sel.name || sel.user_name} (@{sel.user_name})
                  </p>
                  <p className="text-[13px] text-[#4f4659]">
                    {sel.joined} joined · {sel.played} played ·{' '}
                    {sel.rank ? `${sel.name || sel.user_name}'s own rank: ${ordinal(sel.rank)}` : 'no score of their own yet'}
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto rounded-[16px] border border-[#e9e9ec]">
                <table className="w-full min-w-[720px] text-left text-[14px]">
                  <thead className="bg-[#faf9fb] text-[12px] text-[#6b6275]">
                    <tr>
                      <th scope="col" className="px-3.5 py-2.5 font-semibold">Friend</th>
                      <th scope="col" className="px-3.5 py-2.5 font-semibold">Account</th>
                      <th scope="col" className="px-3.5 py-2.5 font-semibold">Joined</th>
                      <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">Runs</th>
                      <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">Best score</th>
                      <th scope="col" className="px-3.5 py-2.5 font-semibold">Referral</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sel.friends.map((f) => (
                      <tr key={f.user_name} className="border-t border-[#e9e9ec]">
                        <th scope="row" className="px-3.5 py-2.5 font-normal">
                          <p className="font-semibold">{f.name || f.user_name}</p>
                          <p className="text-[12px] text-[#6b6275]">@{f.user_name}</p>
                        </th>
                        <td className="px-3.5 py-2.5">
                          {f.is_new ? (
                            <span className="rounded-full bg-[#e7f0fd] px-2.5 py-1 text-[12px] font-bold text-[#1d4f91]">New to Vhennus</span>
                          ) : (
                            <span className="rounded-full bg-[#f2f2f4] px-2.5 py-1 text-[12px] font-bold text-[#4f4659]">Existing member</span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 text-[#4f4659]">{fmtWhen(f.joined_at)}</td>
                        <td className="px-3.5 py-2.5 text-right">{f.runs}</td>
                        <td className="px-3.5 py-2.5 text-right font-bold">{f.best_score != null ? fmtScore(f.best_score) : '—'}</td>
                        <td className="px-3.5 py-2.5">
                          {f.counts ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f6ef] px-2.5 py-1 text-[12px] font-bold text-[#17714a]">
                              <Check className="h-3 w-3" strokeWidth={3} /> Counts
                            </span>
                          ) : (
                            <span className="rounded-full bg-[#fdf3e2] px-2.5 py-1 text-[12px] font-bold text-[#8a5300]">Not played yet</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
      <p className="text-[12px] leading-[1.45] text-[#6b6275]">
        Only players in the tournament can invite. Each friend has one referrer, set when they join. Invite links are remembered for 3
        days. “New to Vhennus” means the account was created within 3 days before joining.
      </p>
    </div>
  )
}
