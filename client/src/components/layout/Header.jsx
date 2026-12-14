import { useState } from 'react'
import { CalendarCheck, LogOut, Menu, ShieldCheck, UserRound, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  const closeMenu = () => setMenuOpen(false)

  const navItems = !user
    ? [
        { to: '/', label: 'Home', end: true },
        { to: '/services', label: 'Services' },
        { to: '/book', label: 'Book Appointment' },
      ]
    : user.role === 'admin'
      ? [
          { to: '/admin/dashboard', label: 'Dashboard' },
          { to: '/admin/services', label: 'Services' },
          { to: '/admin/bookings', label: 'Bookings' },
          { to: '/admin/availability', label: 'Availability' },
        ]
      : [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/services', label: 'Services' },
          { to: '/book', label: 'Book Appointment' },
          { to: '/my-appointments', label: 'My Appointments' },
        ]

  return (
    <header className="se-header sticky-top">
      <nav className="container navbar navbar-expand-lg py-2" aria-label="Main navigation">
        <Link
          to={user ? (user.role === 'admin' ? '/admin/dashboard' : '/dashboard') : '/'}
          className="se-brand"
          onClick={closeMenu}
        >
          <span className="se-brand-mark" aria-hidden="true">
            <CalendarCheck size={18} />
          </span>
          <span>SlotEase</span>
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto ms-lg-4 gap-1 my-2 my-lg-0">
            {navItems.map((item) => (
              <li className="nav-item" key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `nav-link se-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2 pt-2 pt-lg-0 border-top border-lg-0">
            {user ? (
              <>
                <span className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-light border small fw-medium text-dark">
                  {user.role === 'admin' ? (
                    <ShieldCheck size={15} className="text-primary" aria-hidden="true" />
                  ) : (
                    <UserRound size={15} className="text-primary" aria-hidden="true" />
                  )}
                  <span>{user.name}</span>
                  {user.role === 'admin' && (
                    <span className="badge text-bg-primary rounded-pill">Admin</span>
                  )}
                </span>
                <button
                  type="button"
                  className="btn btn-sm se-btn-outline d-inline-flex align-items-center justify-content-center gap-1"
                  onClick={handleLogout}
                >
                  <LogOut size={15} aria-hidden="true" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-sm se-btn-outline px-3 py-2"
                  onClick={closeMenu}
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="btn btn-sm se-btn-primary px-3 py-2"
                  onClick={closeMenu}
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Header
