import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RequireAuth() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <div className="container auth-route-loading" role="status">Checking your sign-in…</div>
  }
  if (!user) return <Navigate replace state={{ from: location }} to="/login" />
  return <Outlet />
}
