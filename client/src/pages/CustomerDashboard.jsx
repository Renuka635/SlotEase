import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, CalendarCheck, CalendarClock, CheckCircle2, Plus, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import PageHeader from '../components/common/PageHeader.jsx'
import StatusBadge from '../components/common/StatusBadge.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { fetchMyAppointments, fetchServices } from '../services/slotEaseApi.js'
import {
  formatCurrency,
  formatDisplayDate,
  formatTime12h,
  isUpcomingAppointment,
} from '../utils/formatters.js'

function CustomerDashboard() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadData = async () => {
      try {
        const [myAppts, activeServices] = await Promise.all([
          fetchMyAppointments(),
          fetchServices(),
        ])
        if (!active) return
        setAppointments(myAppts)
        setServices(activeServices)
      } catch (err) {
        if (active) setError(err.message || 'Unable to load your dashboard.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadData()
    return () => {
      active = false
    }
  }, [])

  const upcomingAppointments = useMemo(
    () =>
      appointments
        .filter((appt) => isUpcomingAppointment(appt))
        .sort((a, b) =>
          `${a.appointmentDate}${a.startTime}`.localeCompare(
            `${b.appointmentDate}${b.startTime}`,
          ),
        ),
    [appointments],
  )

  const completedCount = useMemo(
    () => appointments.filter((appt) => appt.status === 'completed').length,
    [appointments],
  )

  const nextAppointment = upcomingAppointments[0] || null

  return (
    <div className="container py-4 py-md-5">
      <PageHeader
        eyebrow="Customer Workspace"
        title={`Welcome back, ${user?.name || 'there'}`}
        subtitle="Manage your upcoming schedule and book your next appointment."
        actions={
          <>
            <Link to="/services" className="btn se-btn-outline">
              Browse Services
            </Link>
            <Link to="/book" className="btn se-btn-primary">
              <Plus size={18} aria-hidden="true" /> Book Appointment
            </Link>
          </>
        }
      />

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState message="Loading your dashboard…" />
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-lg-3">
              <div className="se-stat-card p-4">
                <div className="se-stat-icon mb-3">
                  <CalendarClock size={20} aria-hidden="true" />
                </div>
                <p className="text-secondary small mb-1">Upcoming</p>
                <p className="h3 fw-bold se-heading mb-0">{upcomingAppointments.length}</p>
              </div>
            </div>
            <div className="col-sm-6 col-lg-3">
              <div className="se-stat-card p-4">
                <div className="se-stat-icon mb-3">
                  <CheckCircle2 size={20} aria-hidden="true" />
                </div>
                <p className="text-secondary small mb-1">Completed</p>
                <p className="h3 fw-bold se-heading mb-0">{completedCount}</p>
              </div>
            </div>
            <div className="col-sm-6 col-lg-3">
              <div className="se-stat-card p-4">
                <div className="se-stat-icon mb-3">
                  <CalendarCheck size={20} aria-hidden="true" />
                </div>
                <p className="text-secondary small mb-1">Total Bookings</p>
                <p className="h3 fw-bold se-heading mb-0">{appointments.length}</p>
              </div>
            </div>
            <div className="col-sm-6 col-lg-3">
              <div className="se-stat-card p-4">
                <div className="se-stat-icon mb-3">
                  <Sparkles size={20} aria-hidden="true" />
                </div>
                <p className="text-secondary small mb-1">Active Services</p>
                <p className="h3 fw-bold se-heading mb-0">{services.length}</p>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-7">
              <div className="se-surface-card p-4 h-100">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="h5 fw-bold se-heading mb-0">Next Appointment</h2>
                  <Link to="/my-appointments" className="small fw-semibold text-decoration-none">
                    View all <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>

                {nextAppointment ? (
                  <div className="p-4 rounded-3 border bg-light-subtle">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <h3 className="h5 fw-bold se-heading mb-0">
                        {nextAppointment.service?.name || 'Appointment'}
                      </h3>
                      <StatusBadge status={nextAppointment.status} />
                    </div>
                    <p className="text-secondary mb-2">
                      {formatDisplayDate(nextAppointment.appointmentDate)} •{' '}
                      {formatTime12h(nextAppointment.startTime)} –{' '}
                      {formatTime12h(nextAppointment.endTime)}
                    </p>
                    <p className="fw-semibold text-primary mb-0">
                      {formatCurrency(nextAppointment.service?.price)}
                    </p>
                  </div>
                ) : (
                  <EmptyState
                    icon={CalendarClock}
                    title="No upcoming appointments"
                    description="You have no upcoming bookings scheduled right now."
                    action={
                      <Link to="/book" className="btn btn-sm se-btn-primary">
                        Book your next slot
                      </Link>
                    }
                  />
                )}
              </div>
            </div>

            <div className="col-lg-5">
              <div className="se-surface-card p-4 h-100">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="h5 fw-bold se-heading mb-0">Quick Services</h2>
                  <Link to="/services" className="small fw-semibold text-decoration-none">
                    See all
                  </Link>
                </div>
                {services.length === 0 ? (
                  <p className="text-secondary mb-0">No active services listed.</p>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {services.slice(0, 4).map((svc) => (
                      <Link
                        key={svc.id}
                        to={`/book?serviceId=${svc.id}`}
                        className="d-flex align-items-center justify-content-between p-3 rounded-3 border text-decoration-none text-dark"
                      >
                        <div>
                          <div className="fw-semibold se-heading">{svc.name}</div>
                          <div className="small text-secondary">{svc.duration} min</div>
                        </div>
                        <span className="fw-bold text-primary">
                          {formatCurrency(svc.price)}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default CustomerDashboard
