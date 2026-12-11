import type React from "react"
import { useEffect, useRef, useState, useCallback } from "react"
import { Send, Image as ImageIcon, Paperclip, MoreVertical, ArrowLeft, CheckCheck, Reply, X } from "lucide-react"
import { useParams, useSearchParams, useNavigate } from "react-router-dom"
import { type ChatPair, getChatsAPI2 } from "../api"
import { type Chat, type ChatReplyPreview } from "../socket"
import { useChatStore } from "../useChatStore"
import axios from "axios"
import { toast } from "react-toastify"
import Avatar from "../../../Shared/components/Avatar"
import ChatListPane from "../Components/ChatListPane"
import LinkifiedText from "../../../Shared/components/LinkifiedText"
import LinkPreview from "../../../Shared/components/LinkPreview"
import formatISOTime from "../../../Shared/formatISOString"
import { useAuthStore } from "../../auth/useAuthStore"


const SingleChatPage: React.FC = () => {
    const [message, setMessage] = useState<string>("")
    const { id } = useParams()
    const [searchParams, _setSearchParam] = useSearchParams();
    const pairIdParam = searchParams.get("pair_id")
    const authStore = useAuthStore()
    const [chatPair, setChatPair] = useState<ChatPair | null>(null)
    const [replyTarget, setReplyTarget] = useState<Chat | null>(null)
    const [flashId, setFlashId] = useState<string | null>(null)
    const scrollableContainerRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate()
    const messagesByPair = useChatStore((s) => s.messagesByPair)
    const sendChat = useChatStore((s) => s.sendChat)
    const markRead = useChatStore((s) => s.markRead)
    const setMessages = useChatStore((s) => s.setMessages)
    const upsertPair = useChatStore((s) => s.upsertPair)

    const resolvedPairId = pairIdParam || chatPair?.id || ""
    const chatMessages = messagesByPair[resolvedPairId] ?? []

    const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value)
    }

    // Load the conversation whenever the person in the URL changes. On desktop the chat list
    // stays on screen and clicking another chat only changes the URL, so this page is reused:
    // drop the previous chat's state, and ignore a late reply for a chat we've already left.
    useEffect(() => {
        let current = true
        setChatPair(null)
        setReplyTarget(null)
        setMessage("")
        const load = async () => {
            try {
                const resp = await getChatsAPI2(id || "")
                if (!current) return
                setMessages(resp.data.chat_pair.id, resp.data.chats)
                setChatPair(resp.data.chat_pair)
                upsertPair(resp.data.chat_pair)
            } catch (err) {
                if (axios.isAxiosError(err)) {
                    console.error("Error getting chats", err.response?.data?.message);
                } else {
                    console.error("Error getting chats", err);
                }
            }
        }
        load()
        return () => {
            current = false
        }
    }, [id, setMessages, upsertPair])

    // Mark this conversation read when opened and as new messages arrive.
    // The server pushes fresh unread counts to every tab in return.
    useEffect(() => {
        if (!resolvedPairId) return
        markRead(resolvedPairId)
    }, [resolvedPairId, chatMessages.length, markRead])

    // Re-mark when returning to this tab.
    useEffect(() => {
        const onVisible = () => {
            if (document.visibilityState !== 'visible' || !resolvedPairId) return
            markRead(resolvedPairId)
        }
        document.addEventListener('visibilitychange', onVisible)
        return () => document.removeEventListener('visibilitychange', onVisible)
    }, [resolvedPairId, markRead])

    // Brand-new conversation: the initial fetch found no pair, so the first
    // message is keyed under "". Once the server confirms it under the real
    // pair id, follow it there instead of showing an empty screen.
    useEffect(() => {
        if (chatPair || !id) return
        const me = authStore.authUserName
        for (const [pid, list] of Object.entries(messagesByPair)) {
            if (!pid) continue
            const mine = list.some(
                (m) =>
                    !m.id.startsWith('tmp-') &&
                    ((m.sender === me && m.receiver === id) ||
                        (m.sender === id && m.receiver === me))
            )
            if (mine) {
                setChatPair({ id: pid } as ChatPair)
                break
            }
        }
    }, [messagesByPair, chatPair, id, authStore.authUserName])

    const handleSend = async () => {
        if (id == null) {
            return
        }
        if (message.trim() !== '') {
            // A still-sending (tmp-id) target has no server id yet — send plain
            // instead of failing validation; ids swap in on confirm.
            const reply: ChatReplyPreview | null = replyTarget && !replyTarget.id.startsWith('tmp-')
                ? { id: replyTarget.id, sender: replyTarget.sender, message: replyTarget.message }
                : null
            const tempId = await sendChat(
                id,
                message,
                authStore.authUserName ? authStore.authUserName : "",
                resolvedPairId,
                reply
            )
            if (tempId === null) {
                // sendChat already removed the optimistic row and toasted the
                // real reason (network or server validation) — keep the draft.
                return
            }
            setMessage("")
            setReplyTarget(null)
        }
    };

    const scrollToBottom = useCallback((smooth = false) => {
        const container = scrollableContainerRef.current;
        if (!container) return;
        container.scrollTo({ top: container.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    }, []);

    const scrollToChat = (targetId: string) => {
        const el = document.getElementById(`chat-msg-${targetId}`);
        if (!el) {
            toast.info('Original message is not loaded in this view');
            return;
        }
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setFlashId(targetId);
        setTimeout(() => setFlashId((cur) => (cur === targetId ? null : cur)), 1600);
    };

    useEffect(() => {
        scrollToBottom(false);
    }, [chatMessages, scrollToBottom]);

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    const formatMessageDate = (dateString: string) => {
        const date = new Date(dateString)
        const today = new Date()
        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)

        if (date.toDateString() === today.toDateString()) {
            return 'Today'
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday'
        } else {
            return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
        }
    }

    const groupedMessages = chatMessages.reduce((groups: { [key: string]: Chat[] }, chat) => {
        const date = formatMessageDate(chat.created_at)
        if (!groups[date]) {
            groups[date] = []
        }
        groups[date].push(chat)
        return groups
    }, {})

    const otherUserName = chatPair ? (authStore.authUserName === chatPair.user1 ? chatPair.user2 : chatPair.user1) : id || ""
    const otherUserImage = chatPair ? (authStore.authUserName === chatPair.user1 ? chatPair.user2_image : chatPair.user1_image) || null : null

    return (
        <div className="flex h-[100dvh]">
            {/* Desktop: conversation list stays visible on the left */}
            <ChatListPane activeUserName={otherUserName} className="hidden w-[380px] shrink-0 border-r border-[#e9e9ec] lg:flex" />

            <div className="flex min-w-0 flex-1 flex-col bg-white pb-[72px] lg:pb-0">
                {/* Header */}
                <header className="flex items-center gap-3 border-b border-[#e9e9ec] bg-white px-3 py-3 sm:px-6">
                    <button
                        onClick={() => navigate(-1)}
                        aria-label="Back"
                        className="grid h-10 w-10 place-items-center rounded-full text-[#120a16] hover:bg-[#f5f5f7] lg:hidden"
                    >
                        <ArrowLeft className="h-[22px] w-[22px]" />
                    </button>
                    <button type="button" onClick={() => navigate(`/user_profile/${otherUserName}`)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                        <span className="relative">
                            <Avatar src={otherUserImage} name={otherUserName} size={44} />
                            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#22c55e]" />
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-[16px] font-bold text-[#120a16]">{otherUserName}</span>
                            <span className="block text-[13px] text-[#8e8496]">Active recently</span>
                        </span>
                    </button>
                    <button aria-label="More" className="grid h-10 w-10 place-items-center rounded-full text-[#5e5668] hover:bg-[#f5f5f7]">
                        <MoreVertical className="h-5 w-5" />
                    </button>
                </header>

                {/* Messages */}
                <main className="min-h-0 flex-1">
                    <div ref={scrollableContainerRef} className="h-full overflow-y-auto scroll-smooth px-3.5 py-5 sm:px-8">
                        <div className="mx-auto flex max-w-3xl flex-col">
                            <div className="mb-6 flex flex-col items-center text-center">
                                <Avatar src={otherUserImage} name={otherUserName} size={56} />
                                <h3 className="mt-2 text-[16px] font-bold text-[#120a16]">{otherUserName}</h3>
                                <p className="text-[13px] text-[#8e8496]">Start your conversation here</p>
                            </div>

                            {Object.entries(groupedMessages).map(([date, messages]) => (
                                <div key={date} className="mb-4">
                                    <div className="my-4 flex justify-center">
                                        <span className="rounded-full bg-[#f2f2f4] px-3 py-1 text-[12px] font-semibold text-[#5e5668]">{date}</span>
                                    </div>

                                    {messages.map((chat, index) => {
                                        const isSender = authStore.authUserName == chat.sender
                                        const showTime = index === messages.length - 1 || messages[index + 1].sender !== chat.sender

                                        return (
                                            <div
                                                key={chat.id}
                                                id={`chat-msg-${chat.id}`}
                                                className={`group mb-2.5 flex scroll-mt-24 items-end gap-2 ${isSender ? 'flex-row-reverse' : ''}`}
                                            >
                                                <div className={`flex min-w-0 max-w-[calc(100%-44px)] flex-col sm:max-w-[70%] ${isSender ? 'items-end' : 'items-start'}`}>
                                                    <div
                                                        className={[
                                                            'rounded-[20px] px-3.5 py-2.5 transition-shadow',
                                                            isSender ? 'rounded-br-md bg-[#6e1fa3] text-white' : 'rounded-bl-md bg-[#f2f2f4] text-[#120a16]',
                                                            flashId === chat.id ? 'ring-2 ring-[#120a16]/40' : '',
                                                        ].join(' ')}
                                                    >
                                                        {chat.reply_to && (
                                                            <button
                                                                type="button"
                                                                onClick={() => scrollToChat(chat.reply_to!.id)}
                                                                title="Jump to original message"
                                                                className={`mb-1.5 block w-full rounded-[10px] border-l-[3px] px-2.5 py-1.5 text-left hover:opacity-90 ${isSender ? 'border-white bg-white/15' : 'border-[#6e1fa3] bg-white'}`}
                                                            >
                                                                <p className={`truncate text-[12px] font-semibold ${isSender ? 'text-white' : 'text-[#6e1fa3]'}`}>
                                                                    {chat.reply_to.sender === authStore.authUserName ? 'You' : chat.reply_to.sender}
                                                                </p>
                                                                <p className={`truncate text-[13px] ${isSender ? 'text-white/85' : 'text-[#5e5668]'}`}>{chat.reply_to.message}</p>
                                                            </button>
                                                        )}
                                                        <p className="whitespace-pre-wrap break-words text-[15px] leading-[1.45]">
                                                            <LinkifiedText
                                                                text={chat.message}
                                                                linkClassName={isSender ? 'text-white underline underline-offset-2 break-all' : undefined}
                                                            />
                                                        </p>
                                                        <LinkPreview text={chat.message} variant="chat" />
                                                    </div>
                                                    {showTime && (
                                                        <div className={`mt-1 flex items-center gap-1 text-[11px] text-[#8e8496] ${isSender ? 'justify-end' : ''}`}>
                                                            <span>{formatISOTime(chat.updated_at)}</span>
                                                            {isSender && <CheckCheck className="h-3.5 w-3.5 text-[#6e1fa3]" />}
                                                        </div>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setReplyTarget(chat)}
                                                    aria-label="Reply to this message"
                                                    className="mb-5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#e9e9ec] bg-white text-[#5e5668] opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100 max-lg:opacity-60"
                                                >
                                                    <Reply className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        )
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                </main>

                {/* Composer */}
                <footer className="border-t border-[#e9e9ec] bg-white px-3 pb-3 pt-3 sm:px-6 sm:pb-4">
                    <div className="mx-auto max-w-3xl">
                        {replyTarget && (
                            <div className="mb-2.5 flex items-center gap-2.5 rounded-xl border-l-[3px] border-[#6e1fa3] bg-[#f5f5f7] px-3 py-2">
                                <Reply className="h-4 w-4 shrink-0 text-[#6e1fa3]" />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-[12px] font-semibold text-[#6e1fa3]">
                                        Replying to {replyTarget.sender === authStore.authUserName ? 'yourself' : replyTarget.sender}
                                    </p>
                                    <p className="truncate text-[13px] text-[#5e5668]">{replyTarget.message}</p>
                                </div>
                                <button type="button" onClick={() => setReplyTarget(null)} aria-label="Cancel reply" className="grid h-8 w-8 place-items-center rounded-full text-[#8e8496] hover:bg-white">
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        )}
                        <div className="flex items-end gap-2">
                            <button aria-label="Add photo" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#5e5668] hover:bg-[#f5f5f7]">
                                <ImageIcon className="h-5 w-5" />
                            </button>
                            <button aria-label="Attach file" className="hidden h-11 w-11 shrink-0 place-items-center rounded-full text-[#5e5668] hover:bg-[#f5f5f7] sm:grid">
                                <Paperclip className="h-5 w-5" />
                            </button>
                            <div className="flex-1 rounded-[24px] bg-[#f5f5f7] px-1">
                                <textarea
                                    name="message"
                                    value={message}
                                    onChange={handleMessageChange}
                                    onKeyDown={handleKeyPress}
                                    rows={1}
                                    placeholder="Type a message..."
                                    className="block max-h-32 min-h-[46px] w-full resize-none bg-transparent px-4 py-3 text-[15px] text-[#120a16] outline-none placeholder:text-[#8e8496]"
                                />
                            </div>
                            <button
                                onClick={handleSend}
                                disabled={!message.trim()}
                                aria-label="Send"
                                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#6e1fa3] text-white transition-colors hover:bg-[#5b1a8a] disabled:opacity-50"
                            >
                                <Send className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    )
}

export default SingleChatPage