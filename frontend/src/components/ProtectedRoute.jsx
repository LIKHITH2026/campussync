import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function normalizeRole(role) {
  return String(role || '').toLowerCase().replace(/[ _-]/g, '')
}

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm font-medium text-slate-500">Loading CampusSync…</div>
  }

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />

  if (allowedRoles?.length) {
    const role = normalizeRole(user?.role)
    const allowed = allowedRoles.map(normalizeRole)
    if (!allowed.includes(role)) return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
