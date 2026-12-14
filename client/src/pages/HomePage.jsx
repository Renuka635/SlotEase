import { useEffect, useState } from 'react'
import { ArrowRight, CalendarClock, CheckCircle2, Clock, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { fetchAvailability, fetchServices } from '../services/slotEaseApi.js'
import { DAY_NAMES, formatCurrency, formatDuration, formatTime12h } from '../utils/formatters.js'

function HomePage() {
  const { user } = useAuth()
  const [services, setServices] = useState([])
  const [availability, setAvailability] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const [svcList, availList] = await Promise.all([
          fetchServices(),
          fetchAvailability(),
        ])
        if (!active) return
        setServices(svcList.slice(0, 3))
        setAvailability(availList)
      } catch {
        // Landing page degrades gracefully if backend is offline
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const openDays = availability.filter((day) => day.isAvailable)

  return (
    <div className="container py-4 py-md-5">
      <section className="se-hero p-4 p-md-5 mb-5">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <p className="text-uppercase small fw-semibold mb-2" style={{ color: '#c9b9ff', letterSpacing: '0.12em' }}>
              SlotEase Scheduling
            </p>
            <h1 className="display-5 fw-bold text-white mb-3">
              Book smarter. Manage appointments effortlessly.
            </h1>
            <p className="lead text-white-50 mb-4">
              Browse available services, pick a real-time open slot, and manage your upcoming visits from one clean dashboard.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Link
                to={user?.role === 'admin' ? '/admin/dashboard' : '/book'}
                className="btn btn-light btn-lg fw-semibold px-4 d-inline-flex align-items-center gap-2"
                style={{ color: '#18254f' }}
              >
                {user?.role === 'admin' ? 'Go to Admin Dashboard' : 'Book an Appointment'}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link
                to="/services"
                className="btn btn-outline-light btn-lg px-4"
              >
                Explore Services
              </Link>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="bg-white text-dark rounded-4 p-4 shadow-sm">
              <div className="d-flex align-items-center gap-2 mb-3">
                <CalendarClock size={20} className="text-primary" aria-hidden="true" />
                <h2 className="h6 fw-bold mb-0 se-heading">Business Hours</h2>
              </div>
              {loading ? (
                <p className="text-secondary small mb-0">Loading schedule…</p>
              ) : openDays.length === 0 ? (
                <p className="text-secondary small mb-0">
                  Hours are updated regularly by our team. Check available slots when booking.
                </p>
              ) : (
                <ul className="list-unstyled mb-0 small">
                  {availability.map((day) => (
                    <li
                      key={day.id || day.dayOfWeek}
                      className="d-flex justify-content-between py-1 border-bottom border-light-subtle"
                    >
                      <span className="fw-medium">{day.dayName || DAY_NAMES[day.dayOfWeek]}</span>
                      <span className={day.isAvailable ? 'text-success fw-medium' : 'text-secondary'}>
                        {day.isAvailable
                          ? `${formatTime12h(day.startTime)} – ${formatTime12h(day.endTime)}`
                          : 'Closed'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mb-5">
        <div className="row g-4">
          <div className="col-md-4">
            <div className="se-surface-card p-4 h-100">
              <div className="se-stat-icon mb-3">
                <Sparkles size={20} aria-hidden="true" />
              </div>
              <h2 className="h5 fw-bold se-heading">1. Pick a service</h2>
              <p className="text-secondary mb-0">
                Compare transparent pricing, duration, and service details before choosing.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="se-surface-card p-4 h-100">
              <div className="se-stat-icon mb-3">
                <Clock size={20} aria-hidden="true" />
              </div>
              <h2 className="h5 fw-bold se-heading">2. Choose an open slot</h2>
              <p className="text-secondary mb-0">
                See real-time availability synced with working hours and existing bookings.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="se-surface-card p-4 h-100">
              <div className="se-stat-icon mb-3">
                <ShieldCheck size={20} aria-hidden="true" />
              </div>
              <h2 className="h5 fw-bold se-heading">3. Manage effortlessly</h2>
              <p className="text-secondary mb-0">
                View upcoming bookings, check past history, or cancel anytime before your slot.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div>
            <p className="text-uppercase small fw-semibold se-eyebrow mb-1">Featured</p>
            <h2 className="h3 fw-bold se-heading mb-0">Popular Services</h2>
          </div>
          <Link to="/services" className="btn btn-sm se-btn-outline">
            View all services
          </Link>
        </div>

        {loading ? (
          <div className="se-surface-card p-4 text-center text-secondary">
            Loading services…
          </div>
        ) : services.length === 0 ? (
          <div className="se-surface-card p-4 text-center text-secondary">
            Services will appear here once published by the administrator.
          </div>
        ) : (
          <div className="row g-4">
            {services.map((service) => (
              <div className="col-md-4" key={service.id}>
                <div className="se-surface-card p-4 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <h3 className="h5 fw-bold se-heading mb-0">{service.name}</h3>
                      <span className="badge text-bg-light border text-dark fw-semibold">
                        {formatCurrency(service.price)}
                      </span>
                    </div>
                    <p className="text-secondary small mb-3">
                      {service.description || 'Professional appointment session.'}
                    </p>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pt-3 border-top">
                    <span className="small text-secondary d-inline-flex align-items-center gap-1">
                      <CheckCircle2 size={15} className="text-success" aria-hidden="true" />
                      {formatDuration(service.duration)}
                    </span>
                    <Link
                      to={`/book?serviceId=${service.id}`}
                      className="btn btn-sm se-btn-primary"
                    >
                      Book now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default HomePage
