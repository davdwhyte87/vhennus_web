import { useCallback, useEffect, useState } from 'react'
import { Check, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { adminGetBearsAPI, adminMarkBearPaidAPI, adminSetBearsAPI, apiError, type AdminBears } from '../../games/api.ts'

const fmtWhen = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–'

const naira = (n: number) => `₦${n.toLocaleString()}`

/**
 * Admin: blue teddy bears for one tournament. The server decides when a bear appears in a run
 * (pure luck, spread over the time left; a player can win more than one); the admin sets how many there are and
 * the prize, sees who caught one, and marks them paid.
 */
export default function TournamentBearsPanel({ tournamentId }: { tournamentId: string }) {
  const [data, setData] = useState<AdminBears | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [total, setTotal] = useState('')
  const [prize, setPrize] = useState('')
  const [saving, setSaving] = useState(false)
  const [paying, setPaying] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const r = await adminGetBearsAPI(tournamentId)
      setData(r.data ?? null)
      if (r.data) {
        setTotal(String(r.data.bear_total))
        setPrize(String(r.data.bear_prize))
      }
    } catch (e) {
      setError(apiError(e, 'Could not load bears'))
    }
  }, [tournamentId])

  useEffect(() => {
    setData(null)
    setError(null)
    load()
  }, [load])

  const save = async () => {
    const t = Number(total)
    const p = Number(prize)
    if (!Number.isInteger(t) || t < 0 || !Number.isInteger(p) || p < 0) {
      toast.error('Enter whole numbers')
      return
    }
    setSaving(true)
    try {
      await adminSetBearsAPI(tournamentId, { bear_total: t, bear_prize: p })
      toast.success(t === 0 ? 'Bears turned off' : `${t} bears at ${naira(p)} each`)
      await load()
    } catch (e) {
      toast.error(apiError(e, 'Could not save'))
    } finally {
      setSaving(false)
    }
  }

  const togglePaid = async (id: string, paid: boolean) => {
    setPaying(id)
    try {
      await adminMarkBearPaidAPI(id, paid)
      await load()
    } catch (e) {
      toast.error(apiError(e, 'Could not update'))
    } finally {
      setPaying(null)
    }
  }

  if (error) return <p className="border-t border-[#e9e9ec] px-5 py-4 text-[14px] text-[#b3261e]">{error}</p>
  if (!data)
    return (
      <div className="flex items-center gap-2 border-t border-[#e9e9ec] px-5 py-4 text-[14px] text-[#5e5668]">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading bears…
      </div>
    )

  const unpaid = data.winners.filter((w) => !w.paid_at).reduce((sum, w) => sum + w.prize, 0)
  const changed = total !== String(data.bear_total) || prize !== String(data.bear_prize)

  return (
    <div className="flex flex-col gap-[18px] border-t border-[#e9e9ec] bg-[#faf9fb] p-5">
      <div>
        <h3 className="flex items-center gap-2 text-[18px] font-bold">
          <img src="/games/golden-rush/blue-teddy.png" alt="" className="h-7 w-7 object-contain" /> Blue teddy bears
        </h3>
        <p className="mt-1 text-[13px] leading-[1.45] text-[#4f4659]">
          Pure luck: the server decides when a bear runs onto a player's track (never in the first 30 s of a run, never in a
          flagged run). Bears are spread over the time left, and a player can win more than one. A bear that isn't caught goes back
          into the pool.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-[18px] border border-[#e9e9ec] bg-white p-4">
        <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#6b6275]">
          Bears in this tournament
          <input
            type="number"
            min={0}
            max={100}
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            className="h-10 w-[120px] rounded-xl border border-[#e9e9ec] px-3 text-[15px] font-semibold text-[#120a16]"
          />
        </label>
        <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#6b6275]">
          Prize per bear (₦)
          <input
            type="number"
            min={0}
            step={500}
            value={prize}
            onChange={(e) => setPrize(e.target.value)}
            className="h-10 w-[140px] rounded-xl border border-[#e9e9ec] px-3 text-[15px] font-semibold text-[#120a16]"
          />
        </label>
        <button
          type="button"
          disabled={!changed || saving}
          onClick={save}
          className="h-10 rounded-full bg-[#6e1fa3] px-5 text-[14px] font-semibold text-white disabled:bg-[#e9e9ec] disabled:text-[#8e8496]"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
        <p className="text-[13px] text-[#6b6275]">
          Budget: <b className="text-[#120a16]">{naira((Number(total) || 0) * (Number(prize) || 0))}</b>. Set 0 bears to turn it off.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['Won', data.won],
          ['Still out there', data.left],
          ['On a track right now', data.active],
          ['Got away (back in pool)', data.missed],
        ].map(([label, value], i) => (
          <div key={i} className="rounded-[18px] border border-[#e9e9ec] bg-white px-4 py-3.5">
            <p className="text-[12px] font-semibold text-[#6b6275]">{label}</p>
            <p className={`mt-0.5 text-[26px] font-bold ${i === 0 ? 'text-[#1d4fd7]' : ''}`}>{value}</p>
          </div>
        ))}
      </div>
      {data.bear_total > 0 && (
        <p className="-mt-2 text-[12px] text-[#8e8496]">
          Chance per checkpoint right now: {data.chance_now > 0 ? `about 1 in ${Math.round(1 / data.chance_now).toLocaleString()}` : 'none'}
        </p>
      )}

      <div className="overflow-hidden rounded-[18px] border border-[#e9e9ec] bg-white">
        <div className="flex items-center justify-between border-b border-[#e9e9ec] px-4 py-3">
          <p className="text-[14px] font-bold">Winners</p>
          {unpaid > 0 && <p className="text-[13px] font-semibold text-[#b3261e]">{naira(unpaid)} to pay</p>}
        </div>
        {data.winners.length === 0 ? (
          <p className="px-4 py-5 text-[14px] text-[#5e5668]">No one has caught a bear yet.</p>
        ) : (
          data.winners.map((w) => (
            <div key={w.id} className="flex items-center gap-3 border-b border-[#f2f2f4] px-4 py-3 last:border-b-0">
              {w.image ? (
                <img src={w.image} alt="" className="h-9 w-9 rounded-full object-cover" />
              ) : (
                <div className="grid h-9 w-9 place-items-center rounded-full bg-[#e8f1ff] text-[14px] font-bold text-[#1d4fd7]">
                  {(w.name || w.user_name).charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold">{w.name || w.user_name}</p>
                <p className="truncate text-[12px] text-[#8e8496]">
                  @{w.user_name} · caught {fmtWhen(w.won_at)}
                </p>
              </div>
              <p className="text-[14px] font-bold tabular-nums">{naira(w.prize)}</p>
              {w.paid_at ? (
                <button
                  type="button"
                  disabled={paying === w.id}
                  onClick={() => togglePaid(w.id, false)}
                  title={`Paid ${fmtWhen(w.paid_at)}${w.paid_by ? ` by ${w.paid_by}` : ''}. Click to undo.`}
                  className="flex h-8 items-center gap-1 rounded-full bg-[#e8f6ef] px-3 text-[12px] font-bold text-[#1f8a5b]"
                >
                  <Check className="h-3.5 w-3.5" /> Paid
                </button>
              ) : (
                <button
                  type="button"
                  disabled={paying === w.id}
                  onClick={() => togglePaid(w.id, true)}
                  className="h-8 rounded-full border border-[#e9e9ec] px-3 text-[12px] font-semibold hover:border-[#120a16]"
                >
                  Mark paid
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
