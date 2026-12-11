import { Outlet } from 'react-router-dom'
import HomeLayout from './HomeLayout.tsx'
import CommunityShell from '../features/community/components/CommunityShell.tsx'
import { useAuthStore } from '../features/auth/useAuthStore'

/**
 * Frame for public game pages: signed-in players get the normal app (side nav, bottom nav),
 * signed-out visitors (for example from an ad) get the public site's header and footer.
 */
export default function GamePageLayout() {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn())
  if (isLoggedIn) return <HomeLayout />
  return (
    <CommunityShell>
      <Outlet />
    </CommunityShell>
  )
}
