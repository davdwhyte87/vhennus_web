// AllChatsPage.tsx — list on mobile; list + empty conversation pane on desktop.
import { MessageSquareText } from 'lucide-react'
import ChatListPane from '../Components/ChatListPane.tsx'

const AllChatsPage: React.FC = () => {
  return (
    <div className="flex h-[100dvh]">
      <ChatListPane className="w-full border-[#e9e9ec] lg:w-[380px] lg:shrink-0 lg:border-r" />
      <div className="hidden flex-1 flex-col items-center justify-center gap-3 bg-white px-8 text-center lg:flex">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-[#f5f5f7]">
          <MessageSquareText className="h-8 w-8 text-[#6e1fa3]" />
        </div>
        <h2 className="text-[20px] font-bold tracking-[-0.02em]">Your conversations</h2>
        <p className="max-w-sm text-[15px] text-[#8e8496]">Pick a chat on the left to keep the conversation going.</p>
      </div>
    </div>
  )
}

export default AllChatsPage
