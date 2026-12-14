import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import './AuthPages.css'

function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const email = form.email.trim()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    if (!form.password) {
      setError('Enter your password.')
      return
    }

    try {
      const user = await login({ email, password: form.password })
      const from = location.state?.from
      const returnPath =
        from && typeof from.pathname === 'string'
          ? `${from.pathname}${from.search || ''}`
          : null
      const destination =
        user.role === 'admin'
          ? '/admin/dashboard'
          : returnPath && !returnPath.startsWith('/admin')
            ? returnPath
            : '/dashboard'
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'We could not sign you in. Please try again.')
    }
  }

  return (
    <div className="auth-page container py-5">
      <div className="row justify-content-center align-items-stretch g-0 auth-card mx-auto">
        <aside className="col-lg-5 auth-aside d-none d-lg-flex flex-column justify-content-between p-5">
          <div>
            <span className="auth-mark" aria-hidden="true">S</span>
            <p className="text-uppercase small fw-semibold mt-5 mb-2 auth-eyebrow">
              Your time, well spent
            </p>
            <h1 className="display-6 fw-bold text-white">
              Good care starts with an easy booking.
            </h1>
            <p className="text-white-50 mt-3 mb-0">
              Find a time that works for you and keep every appointment in one place.
            </p>
          </div>
          <p className="small text-white-50 mb-0">Simple scheduling. More peace of mind.</p>
        </aside>

        <section className="col-lg-7 p-4 p-md-5">
          <div className="auth-form-wrap mx-auto">
            <div className="mb-4">
              <p className="text-uppercase small fw-semibold auth-eyebrow mb-2">
                Welcome back
              </p>
              <h2 className="h2 fw-bold auth-heading mb-2">Sign in to SlotEase</h2>
              <p className="text-secondary mb-0">
                Pick up where you left off with your appointments.
              </p>
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="login-email" className="form-label fw-medium">
                  Email address
                </label>
                <div className="input-group auth-input">
                  <span className="input-group-text"><Mail size={18} aria-hidden="true" /></span>
                  <input
                    id="login-email"
                    className="form-control"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="login-password" className="form-label fw-medium">
                  Password
                </label>
                <div className="input-group auth-input">
                  <span className="input-group-text"><LockKeyhole size={18} aria-hidden="true" /></span>
                  <input
                    id="login-password"
                    className="form-control"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                  <button
                    className="btn btn-outline-secondary auth-password-toggle"
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword
                      ? <EyeOff size={18} aria-hidden="true" />
                      : <Eye size={18} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <button className="btn btn-primary w-100 auth-submit" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    Signing in…
                  </>
                ) : (
                  <>Sign in <ArrowRight size={18} className="ms-2" aria-hidden="true" /></>
                )}
              </button>
            </form>

            <p className="text-center text-secondary mt-4 mb-0">
              New to SlotEase? <Link to="/register" className="auth-link fw-semibold">Create an account</Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Login
