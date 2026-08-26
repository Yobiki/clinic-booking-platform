import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="grid min-h-[60vh] place-items-center font-bold text-slate-500">Checking your account…</div>
  if (!user) {
    const target = role === 'admin' ? '/admin/login' : '/login'
    return <Navigate to={target} replace state={{ from: location.pathname + location.search }} />
  }
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />
  return children
}
