import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../useAuthStore'
import { saveRedirect, safeNext } from '../redirect'

const ProtectedLayout = () => {
  const authStore = useAuthStore()
  const location = useLocation()

  if (authStore.isLoginLoading) {
    return <div>Loading...</div>
  }

  if (authStore.token.length > 10) return <Outlet />

  // Signed out: remember the page they asked for and come back to it after signing in.
  const wanted = safeNext(location.pathname + location.search + location.hash)
  saveRedirect(wanted)
  return <Navigate to={wanted ? `/login?next=${encodeURIComponent(wanted)}` : '/login'} replace />
}

export default ProtectedLayout
