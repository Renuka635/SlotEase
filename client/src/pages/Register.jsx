import { useState } from 'react'
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import './AuthPages.css'

function Register() {
  const { register, loading } = useAuth()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const name = form.name.trim()
    const email = form.email.trim()
    if (name.length < 2) {
      setError('Name must be at least 2 characters long.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    try {
      await register({ name, email, password: form.password })
      setSuccess('Your customer account is ready. Sign in to continue.')
      setForm({ name: '', email: '', password: '', confirmPassword: '' })
    } catch (requestError) {
      setError(requestError.message || 'We could not create your account. Please try again.')
    }
  }

  return (
    <div className="auth-page container py-5">
      <div className="row justify-content-center align-items-stretch g-0 auth-card mx-auto">
        <aside className="col-lg-5 auth-aside auth-aside-register d-none d-lg-flex flex-column justify-content-between p-5">
          <div>
            <span className="auth-mark" aria-hidden="true">S</span>
            <p className="text-uppercase small fw-semibold mt-5 mb-2 auth-eyebrow">
              A better way to plan
            </p>
            <h1 className="display-6 fw-bold text-white">
              Make room for what matters.
            </h1>
            <p className="text-white-50 mt-3 mb-0">
              Create your free customer account and book appointments on your schedule.
            </p>
          </div>
          <p className="small text-white-50 mb-0">Your appointments, all in one place.</p>
        </aside>

        <section className="col-lg-7 p-4 p-md-5">
          <div className="auth-form-wrap mx-auto">
            <div className="mb-4">
              <p className="text-uppercase small fw-semibold auth-eyebrow mb-2">
                Get started
              </p>
              <h2 className="h2 fw-bold auth-heading mb-2">Create your account</h2>
              <p className="text-secondary mb-0">
                Join SlotEase to manage your appointments with ease.
              </p>
            </div>

            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {success && (
              <div className="alert alert-success d-flex align-items-start gap-2" role="status">
                <CheckCircle2 size={20} className="flex-shrink-0 mt-1" aria-hidden="true" />
                <span>{success} <Link to="/login" className="alert-link">Sign in</Link>.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="register-name" className="form-label fw-medium">Full name</label>
                <div className="input-group auth-input">
                  <span className="input-group-text"><UserRound size={18} aria-hidden="true" /></span>
                  <input
                    id="register-name"
                    className="form-control"
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Your name"
                    value={form.name}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="register-email" className="form-label fw-medium">Email address</label>
                <div className="input-group auth-input">
                  <span className="input-group-text"><Mail size={18} aria-hidden="true" /></span>
                  <input
                    id="register-email"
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

              <div className="mb-3">
                <label htmlFor="register-password" className="form-label fw-medium">Password</label>
                <div className="input-group auth-input">
                  <span className="input-group-text"><LockKeyhole size={18} aria-hidden="true" /></span>
                  <input
                    id="register-password"
                    className="form-control"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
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

              <div className="mb-4">
                <label htmlFor="register-confirm-password" className="form-label fw-medium">
                  Confirm password
                </label>
                <div className="input-group auth-input">
                  <span className="input-group-text"><LockKeyhole size={18} aria-hidden="true" /></span>
                  <input
                    id="register-confirm-password"
                    className="form-control"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                  <button
                    className="btn btn-outline-secondary auth-password-toggle"
                    type="button"
                    onClick={() => setShowConfirmPassword((visible) => !visible)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    aria-pressed={showConfirmPassword}
                  >
                    {showConfirmPassword
                      ? <EyeOff size={18} aria-hidden="true" />
                      : <Eye size={18} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <button className="btn btn-primary w-100 auth-submit" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    Creating account…
                  </>
                ) : (
                  <>Create customer account <ArrowRight size={18} className="ms-2" aria-hidden="true" /></>
                )}
              </button>
            </form>

            <p className="text-center text-secondary mt-4 mb-0">
              Already have an account? <Link to="/login" className="auth-link fw-semibold">Sign in</Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Register
