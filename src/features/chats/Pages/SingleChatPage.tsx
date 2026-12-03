import type React from "react"
import { useEffect, useRef, useState, useCallback } from "react"
import { Send, Image as ImageIcon, Paperclip, MoreVertical, ArrowLeft, CheckCheck, Reply, X } from "lucide-react"
import { useParams, useSearchParams, useNavigate } from "react-router-dom"
import { type ChatPair, getChatsAPI2 } from "../api"
import { type Chat, type ChatReplyPreview } from "../socket"
import { useChatStore } from "../useChatStore"
import axios from "axios"
import { toast } from "react-toastify"
import TextArea from "../../../Shared/components/TextArea"
import LinkifiedText from "../../../Shared/components/LinkifiedText"
import LinkPreview from "../../../Shared/components/LinkPreview"
import AppButton from "../../../Shared/components/Button"
import formatISOTime from "../../../Shared/formatISOString"
import { useAuthStore } from "../../auth/useAuthStore"

const profileImage = (await import("../../../assets/profile2.png")).default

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

    const getChats = async () => {
        try {
            const resp = await getChatsAPI2(id || "")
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

    useEffect(() => {
        getChats()
    }, [])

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
    const otherUserImage = chatPair ? (authStore.authUserName === chatPair.user1 ? chatPair.user2_image || profileImage : chatPair.user1_image || profileImage) : profileImage

    return (
        <div className="flex h-[100dvh] flex-col bg-gray-50 pb-20 lg:pb-0">
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
            `}</style>

            {/* Clean Header */}
            <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3">
                <div className="mx-auto flex w-full max-w-4xl items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <button 
                            onClick={() => navigate(-1)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <div className="flex items-center space-x-3">
                            <div className="relative">
                                <img
                                    src={otherUserImage}
                                    className="w-10 h-10 rounded-full border border-gray-200 object-cover"
                                    alt={otherUserName}
                                />
                                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                            </div>
                            <div>
                                <h2 className="font-semibold text-gray-900">{otherUserName}</h2>
                                <p className="text-xs text-gray-500">Active recently</p>
                            </div>
                        </div>
                    </div>
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <MoreVertical className="w-5 h-5 text-gray-600" />
                    </button>
                </div>
            </header>

            {/* Chat Messages Area */}
            <main className="flex-1 overflow-hidden">
                <div
                    ref={scrollableContainerRef}
                    className="mx-auto h-full w-full max-w-4xl overflow-y-auto scroll-smooth px-4 py-4"
                >
                    {/* Simple Welcome Message */}
                    <div className="text-center mb-8 animate-fade-in">
                        <div className="w-14 h-14 mx-auto mb-3 rounded-full border-2 border-gray-200 overflow-hidden">
                            <img
                                src={otherUserImage}
                                className="w-full h-full object-cover"
                                alt={otherUserName}
                            />
                        </div>
                        <h3 className="font-semibold text-gray-900">{otherUserName}</h3>
                        <p className="text-sm text-gray-500">
                            Start your conversation here
                        </p>
                    </div>

                    {/* Chat Messages */}
                    {Object.entries(groupedMessages).map(([date, messages]) => (
                        <div key={date} className="mb-6">
                            {/* Date Separator */}
                            <div className="flex items-center justify-center my-6">
                                <div className="px-4 py-1 bg-gray-200 rounded-full">
                                    <span className="text-xs font-medium text-gray-600">{date}</span>
                                </div>
                            </div>

                            {/* Messages for this date */}
                            {messages.map((chat, index) => {
                                const isSender = authStore.authUserName == chat.sender
                                const showTime = index === messages.length - 1 || 
                                    messages[index + 1].sender !== chat.sender

                                return (
                                    <div
                                        key={chat.id}
                                        id={`chat-msg-${chat.id}`}
                                        className={`flex mb-3 scroll-mt-24 ${isSender ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`max-w-[85%] ${isSender ? 'ml-4' : 'mr-4'}`}>
                                            <div
                                                className={`px-4 py-3 transition-shadow ${isSender
                                                        ? 'bg-[#912fb1] text-white'
                                                        : 'bg-white text-gray-900 border border-[#eee3f2]'
                                                    } ${flashId === chat.id ? 'ring-2 ring-[#af47d2]' : ''}`}
                                            >
                                                {chat.reply_to && (
                                                    <button
                                                        type="button"
                                                        onClick={() => scrollToChat(chat.reply_to!.id)}
                                                        title="Jump to original message"
                                                        className={`block w-full text-left border-l-2 px-2 py-1 mb-1 hover:opacity-80 ${isSender ? 'border-[#eee3f2] bg-white/10' : 'border-[#af47d2]/60 bg-black/5'}`}
                                                    >
                                                        <p className={`truncate text-[11px] font-medium ${isSender ? 'text-[#e9d0f1]' : 'text-gray-600'}`}>
                                                            {chat.reply_to.sender === authStore.authUserName ? 'You' : chat.reply_to.sender}
                                                        </p>
                                                        <p className={`truncate text-xs ${isSender ? 'text-white/80' : 'text-gray-500'}`}>
                                                            {chat.reply_to.message}
                                                        </p>
                                                    </button>
                                                )}
                                                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                                                    <LinkifiedText
                                                        text={chat.message}
                                                        linkClassName={isSender ? "text-[#e9d0f1] underline decoration-[#af47d2]/50 underline-offset-2 break-all hover:text-white" : undefined}
                                                    />
                                                </p>
                                                <LinkPreview text={chat.message} variant="chat" />
                                            </div>

                                            {showTime && (
                                                <div className={`flex items-center mt-1 space-x-1 text-xs ${
                                                    isSender ? 'justify-end text-gray-500' : 'text-gray-400'
                                                }`}>
                                                    <span>{formatISOTime(chat.updated_at)}</span>
                                                    {isSender && (
                                                        <CheckCheck className="w-3 h-3 ml-1 text-[#e9d0f1]" />
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setReplyTarget(chat)}
                                                        aria-label="Reply to this message"
                                                        className="p-1 rounded-full hover:bg-gray-200 transition-colors"
                                                    >
                                                        <Reply className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    ))}
                </div>
            </main>

            {/* Clean Message Input */}
            <footer className="sticky bottom-0 bg-white border-t border-gray-200 p-4 safe-area-inset-bottom rounded-2xl">
                <div className="mx-auto w-full max-w-4xl">
                {replyTarget && (
                    <div className="mb-2 flex items-center gap-2 border-l-2 border-[#af47d2] bg-gray-50 px-2 py-1.5">
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-medium text-[#af47d2]">
                                Replying to {replyTarget.sender === authStore.authUserName ? 'yourself' : replyTarget.sender}
                            </p>
                            <p className="truncate text-xs text-gray-500">{replyTarget.message}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setReplyTarget(null)}
                            aria-label="Cancel reply"
                            className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors flex-shrink-0"
                        >
                            <X className="w-4 h-4 text-gray-500" />
                        </button>
                    </div>
                )}
                <div className="flex items-center space-x-3">
                    {/* Attachment Button */}
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0">
                        <Paperclip className="w-5 h-5 text-gray-500" />
                    </button>

                    {/* Image Button */}
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0">
                        <ImageIcon className="w-5 h-5 text-gray-500" />
                    </button>

                    {/* Message Input */}
                    <div className="flex-1 rounded-3xl bg-[#fbf5fc] border border-[#eee3f2] px-1 focus-within:border-[#af47d2] transition-colors">
                        <TextArea
                            name="message"
                            value={message}
                            onChange={handleMessageChange}
                            onKeyDown={handleKeyPress}
                            rows={1}
                            placeholder="Type a message..."
                            className="w-full bg-transparent border-0 focus:ring-0 resize-none min-h-[46px] max-h-32 py-3 px-4 text-gray-900 placeholder-gray-500"
                        />
                    </div>

                    {/* Send Button */}
                    <AppButton
                        onClick={handleSend}
                        size="sm"
                        disabled={!message.trim()}
                        className="w-11 h-11"
                    >
                        <Send className="w-5 h-5 text-white" />
                    </AppButton>
                </div>
                </div>
            </footer>
        </div>
    )
}

export default SingleChatPage