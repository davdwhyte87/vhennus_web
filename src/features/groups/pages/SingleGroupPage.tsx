import { useEffect, useRef, useState } from 'react'
import Avatar from '../../../Shared/components/Avatar'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import axios from 'axios'
import { ArrowLeft, Info, Loader2, Reply, Send, Settings, X } from 'lucide-react'
import {
  addTopicAPI,
  closeTopicAPI,
  getGroupAPI,
  getGroupMembersAPI,
  getGroupMessagesAPI,
  type GroupDetail,
  type GroupMember,
  type GroupMessage,
  type GroupReplyPreview,
} from '../api.ts'
import { useGroupStore } from '../useGroupStore.ts'
import { useAuthStore } from '../../auth/useAuthStore.ts'
import formatISOTime from '../../../Shared/formatISOString.ts'
import LinkifiedText from '../../../Shared/components/LinkifiedText.tsx'
import GroupCallBar, { GroupCallHeaderButton } from '../components/GroupCallBar.tsx'

const EMPTY_MESSAGES: GroupMessage[] = []

export default function SingleGroupPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const myName = useAuthStore((s) => s.authUserName ?? '')
  const [group, setGroup] = useState<GroupDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [composer, setComposer] = useState('')
  const [replyTarget, setReplyTarget] = useState<GroupMessage | null>(null)
  const [flashId, setFlashId] = useState<string | null>(null)
  const [msgError, setMsgError] = useState(false)
  const [showMembers, setShowMembers] = useState(false)
  const [topicDraft, setTopicDraft] = useState('')
  // Stable empty fallback: returning a fresh `[]` from the selector retriggers
  // useSyncExternalStore on every snapshot (infinite loop → blank page).
  const messagesByGroup = useGroupStore((s) => s.messagesByGroup)
  const messages = id ? (messagesByGroup[id] ?? EMPTY_MESSAGES) : EMPTY_MESSAGES
  const setMessages = useGroupStore((s) => s.setMessages)
  const prependMessages = useGroupStore((s) => s.prependMessages)
  const sendMessage = useGroupStore((s) => s.sendMessage)
  const markRead = useGroupStore((s) => s.markRead)
  const connected = useGroupStore((s) => s.connected)
  const bottomRef = useRef<HTMLDivElement>(null)

  const load = async () => {
    if (!id) return
    setLoading(true)
    setMsgError(false)
    try {
      // Fetch group first — a messages failure must never blank the whole page
      // (e.g. brand-new group with zero messages).
      const g = await getGroupAPI(id)
      setGroup(g.data)
      try {
        const msgs = await getGroupMessagesAPI(id, { limit: 30 })
        // server returns newest-first; display oldest-first
        const ordered = [...(msgs.data ?? [])].reverse()
        setMessages(id, ordered)
        setHasMore((msgs.data ?? []).length >= 30)
        if (g.data.is_member) {
          const last = ordered[ordered.length - 1]
          markRead(id, last?.id)
        }
      } catch {
        // Messages are non-fatal: still show the group shell + composer.
        setMessages(id, [])
        setHasMore(false)
        setMsgError(true)
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || 'Error loading group')
        if (err.response?.status === 401 || err.response?.status === 404) navigate('/home/groups')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    if (id && messages.length > 0 && group?.is_member) {
      markRead(id, messages[messages.length - 1]?.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length])

  const loadOlder = async () => {
    if (!id || loadingMore || !hasMore || messages.length === 0) return
    setLoadingMore(true)
    try {
      const oldest = messages[0]
      const resp = await getGroupMessagesAPI(id, { limit: 30, before: oldest.created_at })
      const ordered = [...(resp.data ?? [])].reverse()
      if (ordered.length === 0 || (resp.data ?? []).length < 30) setHasMore(false)
      prependMessages(id, ordered)
    } catch {
      // best-effort
    } finally {
      setLoadingMore(false)
    }
  }

  const scrollToMessage = (targetId: string) => {
    const el = document.getElementById(`group-msg-${targetId}`)
    if (!el) {
      toast.info('Original message is not loaded yet — tap “Load older messages”')
      return
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setFlashId(targetId)
    setTimeout(() => setFlashId((cur) => (cur === targetId ? null : cur)), 1600)
  }

  const send = () => {
    if (!id || !composer.trim()) return
    if (!connected) {
      toast.error('Still connecting… try again in a moment')
      return
    }
    // A still-sending (tmp-id) target has no server id yet — send plain instead
    // of failing validation; ids swap in on confirm.
    const reply: GroupReplyPreview | null = replyTarget && !replyTarget.id.startsWith('tmp-')
      ? { id: replyTarget.id, sender: replyTarget.sender, sender_name: replyTarget.sender_name ?? null, text: replyTarget.text }
      : null
    sendMessage(id, composer.trim(), myName, reply)
    setComposer('')
    setReplyTarget(null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-[#5e5668]">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading group…
      </div>
    )
  }
  if (!group) return <p className="py-20 text-center text-[#5e5668]">Group not found.</p>

  const isOwner = group.owner === myName
  const myRole = group.my_role ?? null
  const isGroupAdmin = isOwner || myRole === 'admin' || myRole === 'owner'

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* header */}
      <header className="sticky top-0 z-30 border-b border-[#e9e9ec] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-4xl items-center gap-2 px-3 py-3 sm:px-5">
          <button type="button" onClick={() => navigate('/home/groups')} aria-label="Back" className="grid h-10 w-10 place-items-center rounded-full hover:bg-[#f5f5f7]">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Avatar src={group.image} name={group.name} size={44} className="!rounded-[14px]" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-bold text-[#120a16]">{group.name}</p>
            <p className="truncate text-[13px] text-[#8e8496]">
              {group.member_count} member{group.member_count === 1 ? '' : 's'}
              {group.is_private ? ' · Private' : ' · Public'}
            </p>
          </div>
          <button type="button" onClick={() => setShowMembers(true)} className="grid h-10 w-10 place-items-center rounded-full text-[#5e5668] hover:bg-[#f5f5f7]" aria-label="Group info">
            <Info className="h-5 w-5" />
          </button>
          {group.is_member && (
            <GroupCallHeaderButton groupId={group.id} myName={myName} myRole={myRole} isOwner={isOwner} />
          )}
          {isGroupAdmin && (
            <button
              type="button"
              onClick={() => navigate(`/home/groups/${group.id}/settings`)}
              aria-label="Group settings"
              className="grid h-10 w-10 place-items-center rounded-full text-[#5e5668] hover:bg-[#f5f5f7]"
            >
              <Settings className="h-5 w-5" />
            </button>
          )}
        </div>
        {group.is_member && <GroupCallBar groupId={group.id} myName={myName} myRole={myRole} isOwner={isOwner} />}
        {/* topic banner */}
        {group.open_topic ? (
          <div className="mx-3 mb-3 flex items-center gap-2.5 rounded-[14px] bg-[#f5f5f7] px-3.5 py-2.5 text-[14px] text-[#120a16] sm:mx-5 lg:mx-auto lg:max-w-[52rem]">
            <span className="shrink-0 rounded-full bg-[#120a16] px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.04em] text-white">Topic</span>
            <span className="min-w-0 flex-1 truncate font-medium">{group.open_topic.title}</span>
            {isGroupAdmin && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await closeTopicAPI(group.id, group.open_topic!.id)
                    toast.success('Topic closed')
                    load()
                  } catch {
                    toast.error('Failed to close topic')
                  }
                }}
                className="flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#5e5668] hover:text-[#120a16]"
              >
                <X className="h-3.5 w-3.5" /> Close
              </button>
            )}
          </div>
        ) : (
          isGroupAdmin && <TopicCreator groupId={group.id} draft={topicDraft} setDraft={setTopicDraft} onDone={load} />
        )}
      </header>

      {showMembers && <MembersModal groupId={group.id} onClose={() => setShowMembers(false)} />}

      {/* messages */}
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-2 px-3 py-4 sm:px-5">
        {msgError && (
          <div className="mx-auto flex max-w-md items-center justify-between gap-2 rounded-xl bg-[#f5f5f7] px-3 py-2 text-sm text-[#120a16]">
            <span>Couldn't load messages.</span>
            <button type="button" onClick={load} className="shrink-0 font-medium text-[#6e1fa3] hover:underline">
              Retry
            </button>
          </div>
        )}
        {hasMore && messages.length > 0 && (
          <button type="button" onClick={loadOlder} disabled={loadingMore} className="mx-auto block text-xs text-[#6e1fa3] hover:underline">
            {loadingMore ? 'Loading…' : 'Load older messages'}
          </button>
        )}
        {messages.length === 0 ? (
          <p className="py-16 text-center text-[#5e5668]">No messages yet. Start the conversation!</p>
        ) : (
          messages.map((m) => (
            <Bubble
              key={m.id}
              msg={m}
              mine={m.sender === myName}
              flash={m.id === flashId}
              onReply={setReplyTarget}
              onQuoteClick={scrollToMessage}
            />
          ))
        )}
        <div ref={bottomRef} />
      </main>

      {/* composer */}
      <footer className="sticky bottom-[72px] z-30 border-t border-[#e9e9ec] bg-white/95 px-3 py-3 backdrop-blur-md sm:px-5 lg:bottom-0">
        <div className="mx-auto w-full max-w-4xl">
        {!connected && <p className="mb-1 text-center text-xs text-[#6e1fa3]">Connecting to live chat…</p>}
        {replyTarget && (
          <div className="mb-2.5 flex items-center gap-2.5 rounded-xl border-l-[3px] border-[#6e1fa3] bg-[#f5f5f7] px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-[#6e1fa3]">
                Replying to {replyTarget.sender_name || replyTarget.sender}
              </p>
              <p className="truncate text-xs text-[#5e5668]">{replyTarget.text}</p>
            </div>
            <button
              type="button"
              onClick={() => setReplyTarget(null)}
              aria-label="Cancel reply"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#8e8496] hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="flex gap-2">
          <input
            value={composer}
            onChange={(e) => setComposer(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Send a message…"
            maxLength={4000}
            className="h-[46px] flex-1 rounded-[24px] bg-[#f5f5f7] px-4 text-[15px] outline-none placeholder:text-[#8e8496]"
          />
          <button type="button" onClick={send} aria-label="Send" className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[#6e1fa3] text-white hover:bg-[#5b1a8a]">
            <Send className="h-5 w-5" />
          </button>
        </div>
        </div>
      </footer>
    </div>
  )
}

function Bubble({ msg, mine, flash, onReply, onQuoteClick }: { msg: GroupMessage; mine: boolean; flash: boolean; onReply: (m: GroupMessage) => void; onQuoteClick: (id: string) => void }) {
  const failed = msg.id.startsWith('tmp-')
  return (
    <div id={`group-msg-${msg.id}`} className={`flex scroll-mt-32 ${mine ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[80%] rounded-[20px] px-3.5 py-2.5 text-left transition-shadow sm:max-w-[70%] ${mine ? 'rounded-br-md bg-[#6e1fa3] text-white' : 'rounded-bl-md bg-[#f2f2f4] text-[#120a16]'} ${failed ? 'opacity-60' : ''} ${flash ? 'ring-2 ring-[#120a16]/40' : ''}`}>
        {!mine && <p className="text-left text-[12px] font-bold text-[#6e1fa3]">{msg.sender_name || msg.sender}</p>}
        {msg.reply_to && (
          <button
            type="button"
            onClick={() => onQuoteClick(msg.reply_to!.id)}
            title="Jump to original message"
            className={`mb-1.5 mt-1 block w-full rounded-[10px] border-l-[3px] px-2.5 py-1.5 text-left hover:opacity-90 ${mine ? 'border-white bg-white/15' : 'border-[#6e1fa3] bg-white'}`}
          >
            <p className={`truncate text-[12px] font-semibold ${mine ? 'text-white' : 'text-[#6e1fa3]'}`}>
              {msg.reply_to.sender_name || msg.reply_to.sender}
            </p>
            <p className={`truncate text-xs ${mine ? 'text-white/80' : 'text-[#5e5668]'}`}>{msg.reply_to.text}</p>
          </button>
        )}
        <p className="whitespace-pre-wrap break-words text-[15px]">
          <LinkifiedText
            text={msg.text}
            linkClassName={
              mine
                ? 'text-white underline underline-offset-2 break-all'
                : undefined
            }
          />
        </p>
        {msg.image && <img src={msg.image} alt="" className="mt-1.5 max-h-56 rounded-xl object-cover" />}
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className={`text-left text-[11px] ${mine ? 'text-white/70' : 'text-[#8e8496]'}`}>{formatISOTime(msg.created_at)}</p>
          <button
            type="button"
            onClick={() => onReply(msg)}
            aria-label="Reply to this message"
            className={`grid h-6 w-6 place-items-center rounded-full ${mine ? 'text-white/70 hover:bg-white/10 hover:text-white' : 'text-[#8e8496] hover:bg-white hover:text-[#120a16]'}`}
          >
            <Reply className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

function TopicCreator({
  groupId,
  draft,
  setDraft,
  onDone,
}: {
  groupId: string
  draft: string
  setDraft: (s: string) => void
  onDone: () => void
}) {
  const [saving, setSaving] = useState(false)
  return (
    <div className="mx-3 mb-3 flex items-center gap-2 rounded-[14px] border border-dashed border-[#e9e9ec] p-1.5 sm:mx-5 lg:mx-auto lg:max-w-[52rem]">
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="Add a topic… (e.g. Weekend match discussion)"
        className="h-9 flex-1 bg-transparent px-2.5 text-[14px] outline-none placeholder:text-[#8e8496]"
      />
      <button
        type="button"
        disabled={saving || !draft.trim()}
        onClick={async () => {
          setSaving(true)
          try {
            await addTopicAPI(groupId, draft.trim())
            toast.success('Topic added')
            setDraft('')
            onDone()
          } catch (err) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || 'Failed to add topic')
          } finally {
            setSaving(false)
          }
        }}
        className="h-9 rounded-full bg-[#120a16] px-4 text-[13px] font-semibold text-white disabled:opacity-40"
      >
        {saving ? '…' : 'Add'}
      </button>
    </div>
  )
}

function MembersModal({ groupId, onClose }: { groupId: string; onClose: () => void }) {
  const navigate = useNavigate()
  const [members, setMembers] = useState<GroupMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getGroupMembersAPI(groupId)
      .then((r) => setMembers(r.data ?? []))
      .catch(() => toast.error('Unable to load members'))
      .finally(() => setLoading(false))
  }, [groupId])

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#120a16]/50 px-4" onClick={onClose}>
      <div className="max-h-[80vh] w-full max-w-md overflow-hidden rounded-[24px] bg-white" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-[#e9e9ec] px-5 py-4">
          <p className="text-[18px] font-bold text-[#120a16]">
            Members{!loading && ` (${members.length})`}
          </p>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full hover:bg-[#f5f5f7]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto px-4 py-2">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-[#5e5668]">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading members…
            </div>
          ) : members.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#8e8496]">No members yet.</p>
          ) : (
            members.map((m) => (
              <div key={m.user_name} className="flex items-center gap-2 py-2">
                <button type="button" onClick={() => navigate(`/user_profile/${m.user_name}`)} className="shrink-0">
                  <Avatar src={m.profile?.image} name={m.profile?.name || m.user_name} size={40} />
                </button>
                <button type="button" onClick={() => navigate(`/user_profile/${m.user_name}`)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-[15px] font-semibold text-[#120a16]">{m.profile?.name || m.user_name}</span>
                  <span className="block text-[13px] text-[#8e8496]">@{m.user_name}</span>
                </button>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${m.role === 'member' ? 'bg-[#f2f2f4] text-[#5e5668]' : 'bg-[#120a16] text-white'}`}>{m.role}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
