import type React from 'react'
import BackNav from '../../../Shared/components/BackNav'
import { getUserProfileAPI, unfriendAPI, type Friend, type UserProfile } from '../api'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import PageLoad from '../../../Shared/components/PageLoad'
import { MessageSquare, Search, User, UserMinus, UserPlus, Users } from 'lucide-react'
import PersonRow, { btn } from '../components/PersonRow'
import RailCard from '../components/RailCard'


const MyFriendsPage = () => {
  const navigate = useNavigate()
  const [_userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [userFriends, setUserFriends] = useState<Friend[]>([])
  const [getProfileLoading, setGetProfileLoading] = useState<boolean>(false)

  const getUserProfile = async () => {
    setGetProfileLoading(true)
    try {
      const resp = await getUserProfileAPI()
      setUserProfile(resp.data.profile)
      setUserFriends(resp.data.friends)
      setGetProfileLoading(false)
    } catch (err) {
      console.error('Error fetching user profile', err)
      toast.error('Error fetching user profile')
      setGetProfileLoading(false)
    }
  }

  useEffect(() => {
    getUserProfile()
  }, [])

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-[984px] items-start justify-center gap-8">
        <main className="w-full min-w-0 max-w-[640px] pb-24 lg:pb-10">
          <BackNav title="My Friends" />

          <div className="flex items-center gap-3.5 rounded-[24px] border border-[#e9e9ec] bg-white p-5">
            <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-[#f5f5f7]">
              <Users className="h-[22px] w-[22px] text-[#120a16]" />
            </span>
            <div className="flex-1">
              <h3 className="text-[18px] font-bold tracking-[-0.01em]">Friends List</h3>
              <p className="text-[14px] text-[#8e8496]">
                {userFriends.length} {userFriends.length === 1 ? 'friend' : 'friends'} in total
              </p>
            </div>
            <span className="text-[30px] font-bold tracking-[-0.03em]">{userFriends.length}</span>
          </div>

          <PageLoad loading={getProfileLoading} />

          <div className="mt-4 space-y-3">
            {userFriends.length === 0 && !getProfileLoading ? (
              <div className="rounded-[24px] border border-dashed border-[#dcdce1] bg-white px-6 py-12 text-center">
                <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[#f5f5f7]">
                  <User className="h-8 w-8 text-[#6e1fa3]" />
                </div>
                <h3 className="mb-1 text-[18px] font-bold">No friends yet</h3>
                <p className="mx-auto max-w-sm text-[#8e8496]">Start connecting with people to see your friends list here</p>
              </div>
            ) : (
              userFriends.map((friend) => (
                <FriendComponent
                  key={friend.user_name}
                  friend={friend}
                  onRemoved={(userName) => setUserFriends((prev) => prev.filter((f) => f.user_name !== userName))}
                />
              ))
            )}
          </div>
        </main>

        <aside className="sticky top-6 hidden w-[300px] shrink-0 flex-col gap-5 xl:flex">
          <RailCard icon={<Search className="h-[18px] w-[18px]" />} title="Find more friends" text="Search by name, skills or interests and grow your circle." cta="Find Friends" onClick={() => navigate('/find_friends')} />
          <RailCard icon={<UserPlus className="h-[18px] w-[18px]" />} title="Friend Requests" text="See who wants to connect with you." cta="View requests" onClick={() => navigate('/my_friend_requests')} />
        </aside>
      </div>
    </div>
  )
}

interface FriendsComponentProps {
  friend: Friend
  onRemoved: (userName: string) => void
}

const FriendComponent: React.FC<FriendsComponentProps> = ({
  friend,
  onRemoved,
}) => {
  const navigate = useNavigate()
  const [removing, setRemoving] = useState(false)

  const handleUnfriend = async () => {
    if (!window.confirm(`Remove @${friend.user_name} from your friends?`)) return
    setRemoving(true)
    try {
      await unfriendAPI(friend.user_name)
      toast.success('Friend removed')
      onRemoved(friend.user_name)
    } catch {
      toast.error('Unable to remove friend')
      setRemoving(false)
    }
  }

  return (
    <PersonRow
      name={friend.name}
      userName={friend.user_name}
      bio={friend.bio}
      image={friend.image}
      isFriend
      onOpen={() => navigate(`/user_profile/${friend.user_name}`)}
      actions={
        <>
          <button type="button" onClick={() => navigate(`/chat/single_chat/${friend.user_name}`)} aria-label={`Message ${friend.user_name}`} className={btn.round}>
            <MessageSquare className="h-[18px] w-[18px]" />
          </button>
          <button type="button" onClick={handleUnfriend} disabled={removing} aria-label={`Unfriend ${friend.user_name}`} className={btn.round}>
            <UserMinus className="h-[18px] w-[18px]" />
          </button>
        </>
      }
    />
  )
}

export default MyFriendsPage
