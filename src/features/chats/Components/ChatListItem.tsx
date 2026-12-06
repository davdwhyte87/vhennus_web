// ChatListItem.tsx
import { useNavigate } from "react-router-dom"
import type { ChatPair } from "../api"

import { useAuthStore } from "../../auth/useAuthStore"
import Avatar from "../../../Shared/components/Avatar"

export interface ChatPairItemProps {
    pair: ChatPair
    unreadCount?: number
    active?: boolean
}

const ChatListItem: React.FC<ChatPairItemProps> = ({ pair, unreadCount = 0, active = false }) => {
    const navigate = useNavigate()
    const authStore = useAuthStore()

    // Determine the other user
    const isUser1 = authStore.authUserName === pair.user1
    const otherUserName = isUser1 ? pair.user2 : pair.user1
    const otherUserImage = isUser1 ? pair.user2_image : pair.user1_image
    const hasImage = !!otherUserImage

    // Real unread count from read receipts (all_read is legacy).
    const hasUnread = unreadCount > 0

    // Format time display
    const formatDisplayTime = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffMs = now.getTime() - date.getTime()
        const diffHours = diffMs / (1000 * 60 * 60)
        
        if (diffHours < 1) {
            const diffMinutes = Math.floor(diffMs / (1000 * 60))
            if (diffMinutes < 1) return "Just now"
            return `${diffMinutes}m`
        } else if (diffHours < 24) {
            return `${Math.floor(diffHours)}h`
        } else if (diffHours < 168) { // 7 days
            const diffDays = Math.floor(diffHours / 24)
            return `${diffDays}d`
        } else {
            return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
        }
    }

    const handleOpenChat = () => {
        navigate(`/chat/single_chat/${otherUserName}?pair_id=${pair.id}`)
    }

    return (
        <button
            type="button"
            onClick={handleOpenChat}
            className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors ${
                active ? 'bg-[#f2f2f4]' : 'hover:bg-[#f5f5f7]'
            }`}
        >
            <Avatar src={hasImage ? otherUserImage : null} name={otherUserName} size={48} />
            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                    <h3 className={`flex-1 truncate text-[15px] text-[#120a16] ${hasUnread ? 'font-bold' : 'font-semibold'}`}>
                        {otherUserName}
                    </h3>
                    <span className={`whitespace-nowrap text-[12px] ${hasUnread ? 'font-semibold text-[#6e1fa3]' : 'text-[#8e8496]'}`}>
                        {formatDisplayTime(pair.updated_at)}
                    </span>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5">
                    <p className={`flex-1 truncate text-[14px] ${hasUnread ? 'font-medium text-[#120a16]' : 'text-[#5e5668]'}`}>
                        {truncateText(pair.last_message, 60)}
                    </p>
                    {hasUnread && (
                        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#6e1fa3] px-1.5 text-[11px] font-bold text-white">
                            {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                    )}
                </div>
            </div>
        </button>
    )
}

function truncateText(text: string, maxLength: number): string {
    if (!text || text.trim() === "") return "Start a conversation..."
    if (text.length <= maxLength) {
        return text;
    }
    return text.slice(0, maxLength) + '...';
}

export default ChatListItem;