import vhennusLogo from '../../assets/vlogosm.png'
import NotificationBell from '../../features/notifications/NotificationBell'

const HomeNav: React.FC = () => {
  return (
    <nav className="sticky top-0 z-40 border-b border-[#eee3f2] bg-white/90 backdrop-blur-xl">
      <div className="mx-auto">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={vhennusLogo} alt="" className="h-[22px] w-auto" />
            <div>
              <h1 className="text-xl font-medium tracking-[-0.02em] text-[#130b16]">Vhennus</h1>
              <p className="text-xs text-[#685a6d]">One digital planet</p>
            </div>
          </div>
          <NotificationBell />
        </div>
      </div>
    </nav>
  )
}

export default HomeNav
