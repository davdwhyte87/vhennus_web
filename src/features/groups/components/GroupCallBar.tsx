import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Phone } from 'lucide-react'
import { getCallAPI, startCallAPI } from '../api'
import { useGroupCallStore } from '../useGroupCallStore'
import { useGroupVoice } from '../useGroupVoice'

export function GroupCallHeaderButton({ groupId, myName, myRole, isOwner }: { groupId: string; myName: string; myRole?: string | null; isOwner: boolean }) {
  const navigate = useNavigate()
  const call = useGroupCallStore((s) => s.callsByGroup[groupId])
  const setCall = useGroupCallStore((s) => s.setCall)
  const store = useGroupCallStore.getState()

  const isGroupAdmin = isOwner || myRole === 'admin' || myRole === 'owner'
  const canStart = !call?.active && isGroupAdmin
  // Read-only check — voice/WebRTC stays owned by GroupCallBar to avoid double peer connections.
  const amInCall = !!call?.active && (call.participants ?? []).some((p) => p.user_name === myName)

  useEffect(() => {
    let cancelled = false
    getCallAPI(groupId)
      .then((r) => {
        if (!cancelled && r.data) setCall(r.data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId])

  const doStart = async () => {
    try {
      const r = await startCallAPI(groupId)
      if (r.data) setCall(r.data)
      store.startCall(groupId)
      store.joinCall(groupId)
      navigate(`/home/groups/${groupId}/call`)
    } catch {
      toast.error('Could not start call')
    }
  }

  const doJoin = () => {
    store.joinCall(groupId)
    navigate(`/home/groups/${groupId}/call`)
  }

  // No call + no permission → no button at all
  if (!call?.active) {
    if (!canStart) return null
    return (
      <button
        type="button"
        onClick={doStart}
        aria-label="Start call"
        title="Start call"
        className="grid h-10 w-10 place-items-center rounded-full text-[#5e5668] hover:bg-[#f5f5f7]"
      >
        <Phone className="h-5 w-5" />
      </button>
    )
  }

  // Active call
  if (!amInCall) {
    return (
      <button
        type="button"
        onClick={doJoin}
        aria-label="Join call"
        title="Join live call"
        className="relative grid h-10 w-10 place-items-center rounded-full text-[#5e5668] hover:bg-[#f5f5f7]"
      >
        <Phone className="h-5 w-5" />
        <span className="absolute right-1 top-1 h-2.5 w-2.5 animate-pulse rounded-full bg-[#1f8a5b] ring-2 ring-[#ffffff]" />
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => navigate(`/home/groups/${groupId}/call`)}
      aria-label="Return to call"
      title="Return to call (you're on this call)"
      className="relative grid h-10 w-10 place-items-center rounded-full bg-[#1f8a5b]/10 text-[#1f8a5b] hover:bg-[#1f8a5b] hover:text-white"
    >
      <Phone className="h-5 w-5" />
      <span className="absolute right-1 top-1 h-2.5 w-2.5 animate-pulse rounded-full bg-[#1f8a5b] ring-2 ring-[#ffffff]" />
    </button>
  )
}

export default function GroupCallBar({ groupId, myName }: { groupId: string; myName: string; myRole?: string | null; isOwner: boolean }) {
  const navigate = useNavigate()
  const call = useGroupCallStore((s) => s.callsByGroup[groupId])
  const setCall = useGroupCallStore((s) => s.setCall)
  // Voice stays mounted here so audio keeps playing while reading messages.
  // The call page mounts its own voice session when opened.
  const { amInCall, audioElements } = useGroupVoice(groupId, myName)

  useEffect(() => {
    let cancelled = false
    getCallAPI(groupId)
      .then((r) => {
        if (!cancelled && r.data) setCall(r.data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId])

  // Idle state lives in the header button now — no banner when there's no live call.
  if (!call?.active) {
    return null
  }

  const count = call.participants?.length ?? 0

  return (
    <div className="mx-3 mb-3 overflow-hidden rounded-[14px] bg-[#e8f6ef] text-[#120a16] sm:mx-5 lg:mx-auto lg:max-w-[52rem]">
      <button
        type="button"
        onClick={() => navigate(`/home/groups/${groupId}/call`)}
        className="flex w-full items-center gap-2 px-4 py-2.5 text-left"
      >
        <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#1f8a5b]" />
        <span className="min-w-0 flex-1 truncate text-[14px]">
          <span className="font-bold text-[#1f8a5b]">Live call · {count} on call</span>
          <span className="text-[#5e5668]"> · 🎙 {call.speaker ?? '—'}</span>
        </span>
        <span className="shrink-0 rounded-full bg-[#1f8a5b] px-3.5 py-1.5 text-xs font-bold text-white">
          {amInCall ? 'Open call' : 'Join'}
        </span>
      </button>

      {/* remote audio */}
      {Object.entries(audioElements).map(([user, stream]) => (
        <RemoteAudio key={user} stream={stream} />
      ))}
    </div>
  )
}

function RemoteAudio({ stream }: { stream: MediaStream }) {
  return (
    <audio
      autoPlay
      playsInline
      ref={(el) => {
        if (el && el.srcObject !== stream) el.srcObject = stream
      }}
    />
  )
}
