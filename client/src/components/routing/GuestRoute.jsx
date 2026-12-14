import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

function GuestRoute() {
  const { user, token, loading } = useAuth()

  if (loading) {
    return (
      <div className="container py-5 text-center" role="status">
        <span className="spinner-border text-primary" aria-hidden="true" />
        <span className="visually-hidden">Checking session…</span>
      </div>
    )
  }

  if (token && user) {
    const destination = user.role === 'admin' ? '/admin/dashboard' : '/dashboard'
    return <Navigate to={destination} replace />
  }

  return <Outlet />
}

export default GuestRoute
