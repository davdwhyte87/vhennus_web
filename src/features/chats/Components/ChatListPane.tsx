import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { Filter, MessageSquarePlus, Search } from 'lucide-react'
import ChatListItem from './ChatListItem.tsx'
import { type ChatPair, getAllMyChatPairsAPI } from '../api.ts'
import { useChatStore } from '../useChatStore.ts'
import { useAuthStore } from '../../auth/useAuthStore.ts'
import AppButton from '../../../Shared/components/Button'

interface Props {
  /** User name of the conversation currently open (highlights it). */
  activeUserName?: string
  className?: string
}

/** Conversation list: header, search and rows. Used full-screen on mobile and as the left pane on desktop. */
export default function ChatListPane({ activeUserName, className = '' }: Props) {
  const [chatPairs, setChatPairs] = useState<ChatPair[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const unreadTotal = useChatStore((s) => s.unreadTotal)
  const unreadByPair = useChatStore((s) => s.unreadByPair)
  const setPairs = useChatStore((s) => s.setPairs)
  const refreshUnread = useChatStore((s) => s.refreshUnread)
  const me = useAuthStore((s) => s.authUserName)

  useEffect(() => {
    let alive = true
    ;(async () => {
      setIsLoading(true)
      try {
        const resp = await getAllMyChatPairsAPI()
        if (!alive) return
        setChatPairs(resp.data ?? [])
        setPairs(resp.data ?? [])
      } catch (err) {
        if (axios.isAxiosError(err)) toast.error(err.response?.data?.message || 'Error getting chat pairs')
        else toast.error('Error sending api request')
      } finally {
        if (alive) setIsLoading(false)
      }
    })()
    refreshUnread()
    return () => {
      alive = false
    }
  }, [])

  const visible = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    const list = q
      ? chatPairs.filter((p) => p.user1.toLowerCase().includes(q) || p.user2.toLowerCase().includes(q))
      : chatPairs
    // Unread first, then most recent.
    return [...list].sort((a, b) => {
      const ua = (unreadByPair[a.id] ?? 0) > 0 ? 1 : 0
      const ub = (unreadByPair[b.id] ?? 0) > 0 ? 1 : 0
      if (ua !== ub) return ub - ua
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    })
  }, [chatPairs, searchTerm, unreadByPair])

  const otherOf = (p: ChatPair) => (p.user1 === me ? p.user2 : p.user1)

  return (
    <div className={`flex min-h-0 flex-col ${className}`}>
      <div className="flex flex-col gap-3.5 px-4 pb-3 pt-5 lg:pt-7">
        <div className="flex items-center gap-2 px-1">
          <h1 className="text-[24px] font-bold tracking-[-0.03em]">Chats</h1>
          {unreadTotal > 0 && (
            <span className="rounded-full bg-[#f2f2f4] px-2 py-0.5 text-[12px] font-semibold text-[#5e5668]">{unreadTotal} unread</span>
          )}
          <button
            type="button"
            aria-label="Filter"
            className="ml-auto grid h-10 w-10 place-items-center rounded-full border border-[#e9e9ec] bg-white text-[#5e5668] hover:border-[#120a16]"
          >
            <Filter className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            aria-label="New chat"
            className="grid h-10 w-10 place-items-center rounded-full bg-[#6e1fa3] text-white hover:bg-[#5b1a8a]"
          >
            <MessageSquarePlus className="h-[18px] w-[18px]" />
          </button>
        </div>
        <label className="flex items-center gap-2.5 rounded-[14px] bg-[#f5f5f7] px-3.5">
          <Search className="h-[18px] w-[18px] text-[#8e8496]" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-12 w-full bg-transparent text-[15px] outline-none placeholder:text-[#8e8496]"
          />
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-24 lg:pb-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="mb-3 h-10 w-10 animate-spin rounded-full border-[3px] border-[#e9e9ec] border-t-[#6e1fa3]" />
            <p className="text-[14px] text-[#8e8496]">Loading conversations...</p>
          </div>
        ) : chatPairs.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-16 text-center">
            <div className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-[#f5f5f7]">
              <MessageSquarePlus className="h-8 w-8 text-[#6e1fa3]" />
            </div>
            <h3 className="text-[18px] font-bold">No conversations yet</h3>
            <p className="mb-6 mt-1 max-w-sm text-[#8e8496]">Start messaging your friends to begin your conversations</p>
            <AppButton>Start New Chat</AppButton>
          </div>
        ) : visible.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-[#5e5668]">No conversations found</p>
            <button type="button" onClick={() => setSearchTerm('')} className="mt-2 text-[14px] font-semibold text-[#6e1fa3]">
              Clear search
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {visible.map((pair) => (
              <ChatListItem
                key={pair.id}
                pair={pair}
                unreadCount={unreadByPair[pair.id] ?? 0}
                active={!!activeUserName && otherOf(pair) === activeUserName}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
