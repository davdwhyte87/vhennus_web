import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { BarChart3, Gamepad2, Image as ImageIcon, Plus, RotateCw, Sparkles, Store, TrendingUp, Users } from 'lucide-react'
import Avatar from '../../../Shared/components/Avatar.tsx'
import { useMySummary } from '../../../Shared/useMySummary.ts'
import { toast } from 'react-toastify'
import Post from '../Components/Post.tsx'
import { getPostFeeds, type PostFeed } from '../api.ts'
import HomeNav from '../../../Shared/components/HomeNav.tsx'
import PageLoad from '../../../Shared/components/PageLoad.tsx'
import AppButton from '../../../Shared/components/Button.tsx'
import PwaInstallPrompt from '../../notifications/PwaInstallPrompt.tsx'

const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const [posts, setPosts] = useState<PostFeed[]>([])
  const [isPostsLoading, setIsPostLoading] = useState<boolean>(false)
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false)
  const me = useMySummary()
  const refreshButtonClassName = [
    'flex items-center gap-2 rounded-full border border-[#e9e9ec] bg-white px-3.5 py-2',
    'text-[14px] font-semibold text-[#6e1fa3] transition-colors',
    'hover:border-[#120a16] disabled:opacity-60',
  ].join(' ')
  const fabClassName = [
    'fixed bottom-28 right-5 z-40 grid h-14 w-14 place-items-center',
    'rounded-full bg-[#6e1fa3] text-white shadow-[0_10px_24px_rgba(110,31,163,.35)] transition-colors',
    'hover:bg-[#5b1a8a] sm:right-8 lg:bottom-8',
  ].join(' ')
  const toTopClassName = [
    'fixed bottom-44 right-5 z-40 grid h-11 w-11 place-items-center',
    'rounded-full border border-[#e9e9ec] bg-white shadow-lg',
    'transition-colors hover:text-[#6e1fa3] sm:right-8 lg:bottom-24',
  ].join(' ')

  const getFeeds = async () => {
    setIsPostLoading(true)
    try {
      const result = await getPostFeeds()
      setPosts(result.data)
    } catch (err) {
      console.error('Error fetching feeds', err)
      toast.error('Error fetching feeds')
    } finally {
      setIsPostLoading(false)
      setIsRefreshing(false)
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await getFeeds()
  }

  useEffect(() => {
    getFeeds()
  }, [])

  return (
    <div className="min-h-screen">
      <HomeNav />

      <div className="mx-auto flex max-w-[984px] items-start justify-center gap-8 pt-2 lg:pt-2">
        <div className="w-full max-w-[620px] min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#f2f2f4]">
                <TrendingUp className="h-5 w-5 text-[#120a16]" />
              </span>
              <div>
                <p className="text-[20px] font-bold leading-tight tracking-[-0.02em] text-[#120a16] sm:text-[24px]">Community feed</p>
                <p className="text-[13px] text-[#8e8496]">
                  {posts.length} post{posts.length === 1 ? '' : 's'}
                </p>
              </div>
            </div>

            <button type="button" onClick={handleRefresh} disabled={isRefreshing} className={refreshButtonClassName}>
              <RotateCw className={['h-4 w-4 text-[#6e1fa3]', isRefreshing ? 'animate-spin' : ''].join(' ')} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>

          {/* Composer */}
          <div className="mt-4 rounded-[24px] border border-[#e9e9ec] bg-white p-5">
            <div className="flex items-center gap-3">
              <Avatar src={me.image} name={me.name || me.userName} size={44} />
              <button
                type="button"
                onClick={() => navigate('/home/feeds/create-post')}
                className="flex-1 rounded-full bg-[#f5f5f7] px-[18px] py-3 text-left text-[15px] text-[#8e8496] transition-colors hover:bg-[#efeff1]"
              >
                What&rsquo;s on your mind?
              </button>
            </div>
            <div className="mt-3.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/home/feeds/create-post?photo=1')}
                className="inline-flex items-center gap-2 rounded-full bg-[#f5f5f7] px-3.5 py-2 text-[14px] font-medium text-[#120a16] hover:bg-[#efeff1]"
              >
                <ImageIcon className="h-[18px] w-[18px]" /> Photo
              </button>
              <button
                type="button"
                onClick={() => navigate('/home/feeds/create-post?poll=1')}
                className="inline-flex items-center gap-2 rounded-full bg-[#f5f5f7] px-3.5 py-2 text-[14px] font-medium text-[#120a16] hover:bg-[#efeff1]"
              >
                <BarChart3 className="h-[18px] w-[18px]" /> Poll
              </button>
              <AppButton size="md" className="ml-auto" onClick={() => navigate('/home/feeds/create-post')}>
                Post
              </AppButton>
            </div>
          </div>

          <div className="py-5">
            <PageLoad loading={isPostsLoading} />

            {posts.length === 0 && !isPostsLoading ? (
              <div className="rounded-[24px] border border-[#e9e9ec] bg-white px-6 py-16 text-center">
                <div className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full bg-[#f5f5f7]">
                  <Sparkles className="h-9 w-9 text-[#6e1fa3]" />
                </div>
                <h3 className="text-[20px] font-bold text-[#120a16]">No posts yet</h3>
                <p className="mt-2 text-[#5e5668]">Be the first to share something amazing.</p>
                <AppButton className="mt-6" onClick={() => navigate('/home/feeds/create-post')}>
                  <Plus className="h-5 w-5" />
                  Create First Post
                </AppButton>
              </div>
            ) : (
              <div className="w-full">
                {posts.map((post) => (
                  <Post key={post.id} mpost={post} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right rail (sticky) */}
        <aside className="sticky top-6 hidden w-[320px] shrink-0 xl:block">
          <div className="rounded-[24px] border border-[#e9e9ec] bg-white p-5">
            <p className="text-[17px] font-bold tracking-[-0.01em]">Worlds on Vhennus</p>
            <div className="mt-4 flex flex-col gap-4">
              {[
                { icon: Users, title: 'Social', text: 'Connect with people', live: true, bg: 'bg-[#f1e7fb]' },
                { icon: Store, title: 'Business', text: 'Showcase what you make', live: false, bg: 'bg-[#ffede6]' },
                { icon: Gamepad2, title: 'Gaming', text: 'Play with the world', live: false, bg: 'bg-[#e8f7f2]' },
              ].map(({ icon: Icon, title, text, live, bg }) => (
                <div key={title} className="flex items-center gap-3">
                  <span className={`grid h-10 w-10 place-items-center rounded-xl ${bg}`}>
                    <Icon className="h-5 w-5 text-[#120a16]" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-[15px] font-semibold">{title}</span>
                    <span className="block text-[13px] text-[#8e8496]">{text}</span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${live ? 'bg-[#e3f6ee] text-[#1f8a5b]' : 'bg-[#f2f2f4] text-[#120a16]'}`}
                  >
                    {live ? 'Live' : 'Soon'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <button
        type="button"
        onClick={() => navigate('/home/feeds/create-post')}
        aria-label="Create post"
        className={fabClassName}
      >
        <Plus className="h-7 w-7" />
      </button>

      {posts.length > 5 && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className={toTopClassName}
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 10l7-7m0 0l7 7m-7-7v18"
            />
          </svg>
        </button>
      )}

      <PwaInstallPrompt />
    </div>
  )
}

export default HomePage
