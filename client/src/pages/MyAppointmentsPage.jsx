import { useEffect, useMemo, useState } from 'react'
import { Calendar, CalendarX, Clock, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import PageHeader from '../components/common/PageHeader.jsx'
import StatusBadge from '../components/common/StatusBadge.jsx'
import { cancelAppointment, fetchMyAppointments } from '../services/slotEaseApi.js'
import {
  formatCurrency,
  formatDisplayDate,
  formatTime12h,
  isUpcomingAppointment,
} from '../utils/formatters.js'

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [tab, setTab] = useState('upcoming')
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const list = await fetchMyAppointments()
        if (active) setAppointments(list)
      } catch (err) {
        if (active) setError(err.message || 'Unable to load your appointments.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const upcomingList = useMemo(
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

  const historyList = useMemo(
    () => appointments.filter((appt) => !isUpcomingAppointment(appt)),
    [appointments],
  )

  const visibleAppointments =
    tab === 'upcoming' ? upcomingList : tab === 'history' ? historyList : appointments

  const handleCancel = async (appointmentId) => {
    setError('')
    setFeedback('')
    setCancellingId(appointmentId)
    try {
      const result = await cancelAppointment(appointmentId)
      setFeedback(result.message || 'Appointment cancelled.')
      setAppointments((current) =>
        current.map((item) => (item.id === appointmentId ? result.appointment : item)),
      )
    } catch (err) {
      setError(err.message || 'Unable to cancel this appointment.')
    } finally {
      setCancellingId('')
    }
  }

  return (
    <div className="container py-4 py-md-5">
      <PageHeader
        eyebrow="Your Schedule"
        title="My Appointments"
        subtitle="Track upcoming bookings, review past visits, or cancel eligible appointments."
        actions={
          <Link to="/book" className="btn se-btn-primary">
            <Plus size={18} aria-hidden="true" /> Book Appointment
          </Link>
        }
      />

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {feedback && (
        <div className="alert alert-success" role="status">
          {feedback}
        </div>
      )}

      <div className="d-flex flex-wrap gap-2 mb-4">
        <button
          type="button"
          className={`btn btn-sm ${tab === 'upcoming' ? 'se-btn-primary' : 'se-btn-outline'}`}
          onClick={() => setTab('upcoming')}
        >
          Upcoming ({upcomingList.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'history' ? 'se-btn-primary' : 'se-btn-outline'}`}
          onClick={() => setTab('history')}
        >
          History ({historyList.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'all' ? 'se-btn-primary' : 'se-btn-outline'}`}
          onClick={() => setTab('all')}
        >
          All ({appointments.length})
        </button>
      </div>

      {loading ? (
        <LoadingState message="Loading your appointments…" />
      ) : visibleAppointments.length === 0 ? (
        <EmptyState
          icon={CalendarX}
          title={
            tab === 'upcoming'
              ? 'No upcoming appointments'
              : tab === 'history'
                ? 'No appointment history yet'
                : 'No appointments found'
          }
          description={
            tab === 'upcoming'
              ? 'Ready to plan your next visit? Pick a service and choose an open slot.'
              : 'Past, completed, and cancelled appointments will appear here.'
          }
          action={
            <Link to="/book" className="btn se-btn-primary">
              Book an Appointment
            </Link>
          }
        />
      ) : (
        <div className="row g-3">
          {visibleAppointments.map((appt) => {
            const canCancel = isUpcomingAppointment(appt)
            return (
              <div className="col-12" key={appt.id}>
                <div className="se-surface-card p-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                  <div>
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                      <h2 className="h5 fw-bold se-heading mb-0">
                        {appt.service?.name || 'Service'}
                      </h2>
                      <StatusBadge status={appt.status} />
                    </div>
                    <div className="d-flex flex-wrap gap-3 small text-secondary">
                      <span className="d-inline-flex align-items-center gap-1">
                        <Calendar size={15} aria-hidden="true" />
                        {formatDisplayDate(appt.appointmentDate)}
                      </span>
                      <span className="d-inline-flex align-items-center gap-1">
                        <Clock size={15} aria-hidden="true" />
                        {formatTime12h(appt.startTime)} – {formatTime12h(appt.endTime)}
                      </span>
                      {appt.service?.price !== undefined && (
                        <span className="fw-semibold text-dark">
                          {formatCurrency(appt.service.price)}
                        </span>
                      )}
                    </div>
                    {appt.notes && (
                      <p className="small text-secondary mt-2 mb-0">
                        Note: {appt.notes}
                      </p>
                    )}
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    {canCancel && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        disabled={cancellingId === appt.id}
                        onClick={() => handleCancel(appt.id)}
                      >
                        {cancellingId === appt.id ? 'Cancelling…' : 'Cancel Booking'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MyAppointmentsPage
