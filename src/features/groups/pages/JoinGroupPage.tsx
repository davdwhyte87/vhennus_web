import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import axios from 'axios'
import { ArrowLeft, Loader2 } from 'lucide-react'
import AppButton from '../../../Shared/components/Button.tsx'
import { invitePreviewAPI, joinGroupAPI, type GroupDetail } from '../api.ts'

export default function JoinGroupPage() {
  const { code } = useParams<{ code: string }>()
  const navigate = useNavigate()
  const [group, setGroup] = useState<GroupDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(false)

  useEffect(() => {
    if (!code) return
    invitePreviewAPI(code)
      .then((r) => setGroup(r.data))
      .catch((err) => {
        if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || 'Invalid invite link')
        navigate('/home/groups')
      })
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  const join = async () => {
    if (!group) return
    if (group.is_member) {
      navigate(`/home/groups/${group.id}`)
      return
    }
    setJoining(true)
    try {
      const resp = await joinGroupAPI(group.id)
      const status = resp.data.status
      if (status === 'joined' || status === 'already') {
        toast.success('Welcome to the group!')
        navigate(`/home/groups/${group.id}`)
      } else {
        toast.success('Join request sent. The owner will review it.')
      }
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || 'Could not join group')
    } finally {
      setJoining(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-[#5e5668]">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading invite…
      </div>
    )
  }
  if (!group) return null

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <button type="button" onClick={() => navigate('/home/groups')} className="mb-4 flex items-center gap-1 text-sm text-[#5e5668] hover:text-[#120a16]">
        <ArrowLeft className="h-4 w-4" /> All groups
      </button>
      <div className="overflow-hidden rounded-[24px] border border-[#e9e9ec] bg-white text-center">
        <div className="relative h-24 bg-[#f4eefb] bg-[radial-gradient(#d9c8ef_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="-mt-12 px-6 pb-6">
        <div className="mx-auto grid h-24 w-24 place-items-center overflow-hidden rounded-[24px] bg-[#f2f2f4] text-3xl font-bold ring-4 ring-white">
          {group.image ? <img src={group.image} alt={group.name} className="h-full w-full object-cover" /> : group.name.slice(0, 1).toUpperCase()}
        </div>
        <h1 className="mt-4 text-[22px] font-bold tracking-[-0.02em] text-[#120a16]">{group.name}</h1>
        {group.about && <p className="mt-2 text-[#5e5668]">{group.about}</p>}
        <p className="mt-2 text-[13px] text-[#8e8496]">
          {group.member_count} member{group.member_count === 1 ? '' : 's'}
          {group.is_private ? ' · Private' : ' · Public'}
          {group.categories.length > 0 ? ` · ${group.categories.join(', ')}` : ''}
        </p>
        {group.open_topic && (
          <p className="mt-4 rounded-[14px] bg-[#f5f5f7] px-3 py-2.5 text-sm text-[#120a16]">📌 {group.open_topic.title}</p>
        )}
        <AppButton onClick={join} className="mt-6 w-full">
          {joining ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : group.is_member ? 'Open group' : group.is_private ? 'Request to join' : 'Join group'}
        </AppButton>
        </div>
      </div>
    </div>
  )
}
