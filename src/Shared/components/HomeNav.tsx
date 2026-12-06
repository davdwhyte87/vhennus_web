import Logo from './Logo'
import NotificationBell from '../../features/notifications/NotificationBell'

/** Top bar on mobile (logo + notifications). On desktop the sidebar carries the logo. */
const HomeNav: React.FC = () => {
  return (
    <nav className="sticky top-0 z-40 -mx-4 bg-white/95 px-4 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:hidden">
      <div className="flex h-16 items-center justify-between">
        <Logo />
        <NotificationBell />
      </div>
    </nav>
  )
}

export default HomeNav
