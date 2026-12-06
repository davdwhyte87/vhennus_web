import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import axios from 'axios'
import { ArrowLeft, Crown, Hand, Loader2, MessageSquare, Mic, MicOff, Phone, PhoneOff, X } from 'lucide-react'
import Avatar from '../../../Shared/components/Avatar'
import { endCallAPI, getCallAPI, getGroupAPI, startCallAPI, type GroupDetail } from '../api.ts'
import { useGroupCallStore } from '../useGroupCallStore.ts'
import { useGroupVoice } from '../useGroupVoice.ts'
import { useAuthStore } from '../../auth/useAuthStore.ts'

/**
 * Dedicated voice-call screen. Joining a call (from the group header, the
 * group strip, the groups list or the global banner) lands here.
 * Leaving this screen does NOT leave the call — only "Leave" does.
 */
export default function GroupCallPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const myName = useAuthStore((s) => s.authUserName ?? '')
  const [group, setGroup] = useState<GroupDetail | null>(null)
  const [loading, setLoading] = useState(true)

  const call = useGroupCallStore((s) => (id ? s.callsByGroup[id] : undefined))
  const setCall = useGroupCallStore((s) => s.setCall)
  const store = useGroupCallStore.getState()
  const { amInCall, amSpeaker, micError, audioElements } = useGroupVoice(id ?? '', myName)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    Promise.all([getGroupAPI(id), getCallAPI(id)])
      .then(([g, c]) => {
        if (cancelled) return
        setGroup(g.data)
        if (c.data) setCall(c.data)
      })
      .catch((err) => {
        if (axios.isAxiosError(err)) {
          toast.error(err.response?.data?.message || 'Error loading call')
          if (err.response?.status === 401 || err.response?.status === 404) navigate('/home/groups')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-[#5e5668]">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading call…
      </div>
    )
  }
  if (!id || !group) return <p className="py-20 text-center text-[#5e5668]">Group not found.</p>

  const myRole = group.my_role ?? null
  const isOwner = group.owner === myName
  const isGroupAdmin = isOwner || myRole === 'admin' || myRole === 'owner'
  const amCallAdmin = call?.active && call.call_admin === myName
  const canModerateCall = !!amCallAdmin

  const doStart = async () => {
    try {
      const r = await startCallAPI(id)
      if (r.data) setCall(r.data)
      store.startCall(id)
      store.joinCall(id)
    } catch {
      toast.error('Could not start call')
    }
  }

  const doLeave = () => {
    store.leaveCall(id)
    navigate(`/home/groups/${id}`)
  }

  const doEnd = async () => {
    try {
      await endCallAPI(id)
    } catch {
      /* ws broadcast still ends it */
    }
    store.endCall(id)
    navigate(`/home/groups/${id}`)
  }

  // ---- idle: no live call ----
  if (!call?.active) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <button
          type="button"
          onClick={() => navigate(`/home/groups/${id}`)}
          aria-label="Back to group"
          className="absolute left-4 top-20 grid h-9 w-9 place-items-center rounded-full border border-[#e9e9ec] hover:border-[#120a16] lg:top-6"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-[24px] bg-[#f2f2f4] text-3xl font-bold">
          {group.image ? <img src={group.image} alt={group.name} className="h-full w-full object-cover" /> : group.name.slice(0, 1).toUpperCase()}
        </div>
        <h1 className="mt-4 text-[22px] font-bold tracking-[-0.02em] text-[#120a16]">{group.name}</h1>
        <p className="mt-1 text-sm text-[#8e8496]">No live call right now.</p>
        {isGroupAdmin ? (
          <button
            type="button"
            onClick={doStart}
            className="mt-6 flex items-center gap-2 rounded-full bg-[#6e1fa3] px-6 py-3 font-semibold text-white hover:bg-[#5b1a8a]"
          >
            <Phone className="h-5 w-5" /> Start call
          </button>
        ) : (
          <p className="mt-6 text-sm text-[#5e5668]">You'll be notified here when an admin starts one.</p>
        )}
      </div>
    )
  }

  const sorted = [...(call.participants ?? [])].sort((a, b) => a.joined_at.localeCompare(b.joined_at))
  const hands = call.hands ?? []
  const iRaised = hands.includes(myName)

  // ---- active but not joined: preview + join ----
  if (!amInCall) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <button
          type="button"
          onClick={() => navigate(`/home/groups/${id}`)}
          aria-label="Back to group"
          className="absolute left-4 top-20 grid h-9 w-9 place-items-center rounded-full border border-[#e9e9ec] hover:border-[#120a16] lg:top-6"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <span className="flex items-center gap-1.5 rounded-full bg-[#1f8a5b]/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#1f8a5b]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#1f8a5b]" /> Live now
        </span>
        <h1 className="mt-3 text-[22px] font-bold tracking-[-0.02em] text-[#120a16]">{group.name}</h1>
        <p className="mt-1 text-sm text-[#8e8496]">
          {sorted.length} on call · Speaker: {call.speaker ?? '—'}
        </p>
        <button
          type="button"
          onClick={() => store.joinCall(id)}
          className="mt-6 flex items-center gap-2 rounded-full bg-[#1f8a5b] px-8 py-3 font-semibold text-white hover:bg-[#18724b]"
        >
          <Phone className="h-5 w-5" /> Join call
        </button>
      </div>
    )
  }

  // ---- in call: full call screen ----
  const speakerP = sorted.find((p) => p.user_name === call.speaker)
  const others = sorted.filter((p) => p.user_name !== call.speaker)
  return (
    <div className="flex min-h-[100dvh] flex-col bg-white px-4 pb-24 pt-4 text-[#120a16] sm:px-6 lg:pb-6 [&>*]:mx-auto [&>*]:w-full [&>*]:max-w-3xl">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(`/home/groups/${id}`)}
          aria-label="Back to messages (stays on call)"
          className="grid h-10 w-10 place-items-center rounded-full border border-[#e9e9ec] hover:border-[#120a16]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[18px] font-bold">{group.name}</p>
          <p className="flex items-center gap-1.5 text-[13px] text-[#8e8496]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#1f8a5b]" />
            Live · {sorted.length} on call
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#e8f6ef] px-3 py-1 text-[12px] font-bold text-[#1f8a5b]">
          {amSpeaker ? 'You have the mic' : `🎙 ${call.speaker ?? '—'}`}
        </span>
      </div>

      {micError && <p className="mt-3 rounded-xl bg-[#fff4e5] px-3 py-2 text-center text-xs text-[#9a5b00]">{micError}</p>}

      {/* speaker spotlight */}
      <div className="mt-5 flex flex-col items-center rounded-[28px] bg-[#f4eefb] bg-[radial-gradient(#d9c8ef_1px,transparent_1px)] px-6 py-8 text-center [background-size:16px_16px]">
        <div className="relative">
          <span className="absolute -inset-3 animate-pulse rounded-full border-2 border-[#6e1fa3]/40" />
          <span className="absolute -inset-6 rounded-full border border-dashed border-[#6e1fa3]/25" />
          <div className="grid h-24 w-24 place-items-center rounded-full bg-[#6e1fa3] text-[36px] font-bold text-white ring-4 ring-white">
            {(call.speaker ?? '?').slice(0, 1).toUpperCase()}
          </div>
          <span className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full bg-[#120a16] text-white ring-2 ring-white"><Mic className="h-4 w-4" /></span>
        </div>
        <p className="mt-6 text-[18px] font-bold">
          {speakerP ? (speakerP.user_name === myName ? 'You' : speakerP.user_name) : call.speaker ?? 'Nobody'}
          {call.speaker === call.call_admin && <Crown className="ml-1.5 inline h-4 w-4 text-[#6e1fa3]" />}
        </p>
        <p className="text-[13px] font-semibold text-[#6e1fa3]">Speaking</p>
      </div>

      {/* participants */}
      <p className="mb-2.5 mt-6 text-[13px] font-bold uppercase tracking-[0.06em] text-[#8e8496]">Listening · {others.length}</p>
      <div className="grid flex-1 grid-cols-3 content-start gap-2.5 sm:grid-cols-4">
        {others.map((p) => {
          const isMe = p.user_name === myName
          const raised = hands.includes(p.user_name)
          const canGive = raised && (canModerateCall || amSpeaker)
          return (
            <div
              key={p.user_name}
              className={`flex flex-col items-center gap-1 rounded-[20px] border px-2 py-4 text-center ${raised ? 'border-[#6e1fa3] bg-[#f4eefb]' : 'border-[#e9e9ec] bg-white'}`}
            >
              <div className="relative">
                <Avatar name={p.user_name} size={52} />
                <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-[#f2f2f4] text-[#8e8496] ring-2 ring-white">
                  {raised ? <Hand className="h-3.5 w-3.5 text-[#6e1fa3]" /> : <MicOff className="h-3.5 w-3.5" />}
                </span>
              </div>
              <p className="mt-1 w-full truncate text-[14px] font-semibold">
                {isMe ? 'You' : p.user_name}
                {p.user_name === call.call_admin && <Crown className="ml-1 inline h-3.5 w-3.5 text-[#6e1fa3]" />}
              </p>
              <p className="h-4 text-[12px] text-[#8e8496]">{raised ? 'Hand raised' : 'Listening'}</p>
              {canGive && (
                <button
                  type="button"
                  onClick={() => store.grantMic(id, p.user_name)}
                  className="mt-1 flex items-center gap-1 rounded-full bg-[#120a16] px-2.5 py-1 text-[11px] font-bold text-white"
                >
                  <Mic className="h-3 w-3" /> Give mic
                </button>
              )}
            </div>
          )
        })}
      </div>

      {canModerateCall && call.speaker !== call.call_admin && (
        <button type="button" onClick={() => store.revokeMic(id)} className="mt-3 text-[13px] font-semibold text-[#6e1fa3] hover:underline">
          Take mic back
        </button>
      )}

      {/* controls */}
      <div className="mt-6 flex items-end justify-center gap-5 pb-2">
        {!amSpeaker && (
          <CallControl
            label={iRaised ? 'Lower hand' : 'Raise hand'}
            onClick={() => (iRaised ? store.lowerHand(id) : store.raiseHand(id))}
            className={iRaised ? 'bg-[#6e1fa3] text-white' : 'bg-[#f2f2f4] text-[#120a16] hover:bg-[#e9e9ec]'}
          >
            <Hand className="h-5 w-5" />
          </CallControl>
        )}
        <CallControl label="Messages" onClick={() => navigate(`/home/groups/${id}`)} className="bg-[#f2f2f4] text-[#120a16] hover:bg-[#e9e9ec]">
          <MessageSquare className="h-5 w-5" />
        </CallControl>
        <CallControl label="Leave" onClick={doLeave} className="h-16 w-16 bg-[#e5372b] text-white hover:bg-[#c92d22]">
          <PhoneOff className="h-6 w-6" />
        </CallControl>
        {(canModerateCall || isGroupAdmin) && (
          <CallControl label="End call" onClick={doEnd} className="border border-[#e9e9ec] bg-white text-[#e5372b] hover:border-[#e5372b]">
            <X className="h-5 w-5" />
          </CallControl>
        )}
      </div>
      <p className="pb-2 pt-2 text-center text-[12px] text-[#8e8496]">Leaving this screen keeps you on the call. Tap Leave to hang up.</p>

      {/* remote audio */}
      {Object.entries(audioElements).map(([user, stream]) => (
        <audio
          key={user}
          autoPlay
          playsInline
          ref={(el) => {
            if (el && el.srcObject !== stream) el.srcObject = stream
          }}
        />
      ))}
    </div>
  )
}

function CallControl({ label, onClick, className, children }: { label: string; onClick: () => void; className: string; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="flex flex-col items-center gap-1.5">
      <span className={`grid h-14 w-14 place-items-center rounded-full transition-colors ${className}`}>{children}</span>
      <span className="text-[12px] font-semibold text-[#5e5668]">{label}</span>
    </button>
  )
}
