import { useEffect, useState } from 'react'
import { CalendarX } from 'lucide-react'
import EmptyState from '../../components/common/EmptyState.jsx'
import LoadingState from '../../components/common/LoadingState.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import {
  fetchAllAppointments,
  updateAppointmentStatus,
} from '../../services/slotEaseApi.js'
import { formatCurrency, formatDisplayDate, formatTime12h } from '../../utils/formatters.js'

function AdminBookingsPage() {
  const [appointments, setAppointments] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const list = await fetchAllAppointments({
          status: statusFilter,
          date: dateFilter,
        })
        if (active) {
          setAppointments(list)
          setError('')
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load bookings.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [statusFilter, dateFilter])

  const handleStatusChange = async (appointmentId, newStatus) => {
    setError('')
    setFeedback('')
    setUpdatingId(appointmentId)
    try {
      const res = await updateAppointmentStatus(appointmentId, newStatus)
      setAppointments((prev) =>
        prev.map((item) => (item.id === appointmentId ? res.appointment : item)),
      )
      setFeedback(res.message || 'Appointment status updated.')
    } catch (err) {
      setError(err.message || 'Unable to update appointment status.')
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <div className="container py-4 py-md-5">
      <PageHeader
        eyebrow="Appointment Operations"
        title="Manage Bookings"
        subtitle="Filter customer appointments and update booking statuses."
        actions={
          <div className="d-flex flex-wrap gap-2">
            <select
              className="form-select form-select-sm"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="all">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <input
              type="date"
              className="form-control form-control-sm"
              aria-label="Filter by date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              style={{ width: 'auto' }}
            />
            {(statusFilter !== 'all' || dateFilter) && (
              <button
                type="button"
                className="btn btn-sm se-btn-outline"
                onClick={() => {
                  setStatusFilter('all')
                  setDateFilter('')
                }}
              >
                Reset
              </button>
            )}
          </div>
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

      {loading ? (
        <LoadingState message="Loading customer bookings…" />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={CalendarX}
          title="No matching bookings"
          description="Try clearing the date or status filters, or check back after customers schedule appointments."
        />
      ) : (
        <div className="se-surface-card overflow-hidden">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
                <tr className="small text-secondary">
                  <th className="ps-4">Customer</th>
                  <th>Service</th>
                  <th>Date &amp; Time</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th className="text-end pe-4">Update Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr key={appt.id}>
                    <td className="ps-4">
                      <div className="fw-semibold se-heading">
                        {appt.customer?.name || 'Customer'}
                      </div>
                      <div className="small text-secondary">{appt.customer?.email}</div>
                      {appt.notes && (
                        <div className="small text-secondary mt-1">Note: {appt.notes}</div>
                      )}
                    </td>
                    <td>{appt.service?.name || 'Service'}</td>
                    <td className="small">
                      <div className="fw-medium">{formatDisplayDate(appt.appointmentDate)}</div>
                      <div className="text-secondary">
                        {formatTime12h(appt.startTime)} – {formatTime12h(appt.endTime)}
                      </div>
                    </td>
                    <td className="fw-semibold">
                      {appt.service?.price !== undefined
                        ? formatCurrency(appt.service.price)
                        : '—'}
                    </td>
                    <td>
                      <StatusBadge status={appt.status} />
                    </td>
                    <td className="text-end pe-4">
                      <select
                        className="form-select form-select-sm d-inline-block"
                        style={{ width: 'auto' }}
                        aria-label={`Status for ${appt.customer?.name || 'appointment'}`}
                        value={appt.status}
                        disabled={updatingId === appt.id}
                        onChange={(e) => handleStatusChange(appt.id, e.target.value)}
                      >
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminBookingsPage
