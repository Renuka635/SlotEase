import { useEffect, useState } from 'react'
import {
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  DollarSign,
  Settings2,
  Sparkles,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import LoadingState from '../../components/common/LoadingState.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import { fetchAdminDashboard } from '../../services/slotEaseApi.js'
import { formatCurrency, formatDisplayDate, formatTime12h } from '../../utils/formatters.js'

function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadDashboard = async () => {
      try {
        const result = await fetchAdminDashboard()
        if (active) setData(result)
      } catch (err) {
        if (active) setError(err.message || 'Unable to load dashboard statistics.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadDashboard()
    return () => {
      active = false
    }
  }, [])

  const stats = data?.stats || {}

  return (
    <div className="container py-4 py-md-5">
      <PageHeader
        eyebrow="Administration"
        title="Admin Dashboard"
        subtitle="Monitor bookings, revenue, services, and daily business activity."
        actions={
          <>
            <Link to="/admin/services" className="btn se-btn-outline">
              Manage Services
            </Link>
            <Link to="/admin/availability" className="btn se-btn-outline">
              <Settings2 size={16} aria-hidden="true" /> Working Hours
            </Link>
            <Link to="/admin/bookings" className="btn se-btn-primary">
              Manage Bookings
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
        <LoadingState message="Loading admin statistics…" />
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-lg-4 col-xl-2">
              <div className="se-stat-card p-3 h-100">
                <div className="se-stat-icon mb-2">
                  <CalendarClock size={18} aria-hidden="true" />
                </div>
                <p className="text-secondary small mb-1">Today</p>
                <p className="h4 fw-bold se-heading mb-0">{stats.todayAppointments ?? 0}</p>
              </div>
            </div>
            <div className="col-sm-6 col-lg-4 col-xl-2">
              <div className="se-stat-card p-3 h-100">
                <div className="se-stat-icon mb-2">
                  <CalendarCheck size={18} aria-hidden="true" />
                </div>
                <p className="text-secondary small mb-1">Upcoming</p>
                <p className="h4 fw-bold se-heading mb-0">{stats.upcomingAppointments ?? 0}</p>
              </div>
            </div>
            <div className="col-sm-6 col-lg-4 col-xl-2">
              <div className="se-stat-card p-3 h-100">
                <div className="se-stat-icon mb-2">
                  <CheckCircle2 size={18} aria-hidden="true" />
                </div>
                <p className="text-secondary small mb-1">Completed</p>
                <p className="h4 fw-bold se-heading mb-0">{stats.completedAppointments ?? 0}</p>
              </div>
            </div>
            <div className="col-sm-6 col-lg-4 col-xl-2">
              <div className="se-stat-card p-3 h-100">
                <div className="se-stat-icon mb-2">
                  <Sparkles size={18} aria-hidden="true" />
                </div>
                <p className="text-secondary small mb-1">Active Services</p>
                <p className="h4 fw-bold se-heading mb-0">
                  {stats.activeServices ?? 0} / {stats.totalServices ?? 0}
                </p>
              </div>
            </div>
            <div className="col-sm-6 col-lg-4 col-xl-2">
              <div className="se-stat-card p-3 h-100">
                <div className="se-stat-icon mb-2">
                  <Users size={18} aria-hidden="true" />
                </div>
                <p className="text-secondary small mb-1">Customers</p>
                <p className="h4 fw-bold se-heading mb-0">{stats.totalCustomers ?? 0}</p>
              </div>
            </div>
            <div className="col-sm-6 col-lg-4 col-xl-2">
              <div className="se-stat-card p-3 h-100">
                <div className="se-stat-icon mb-2">
                  <DollarSign size={18} aria-hidden="true" />
                </div>
                <p className="text-secondary small mb-1">Completed Rev.</p>
                <p className="h4 fw-bold se-heading mb-0">
                  {formatCurrency(stats.completedRevenue ?? 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-5">
              <div className="se-surface-card p-4 h-100">
                <h2 className="h5 fw-bold se-heading mb-3">Today&apos;s Confirmed Schedule</h2>
                {!data?.upcomingToday?.length ? (
                  <p className="text-secondary mb-0">No confirmed appointments scheduled today.</p>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {data.upcomingToday.map((appt) => (
                      <div key={appt.id} className="p-3 rounded-3 border bg-light-subtle">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className="fw-semibold se-heading">
                            {formatTime12h(appt.startTime)} – {formatTime12h(appt.endTime)}
                          </span>
                          <StatusBadge status={appt.status} />
                        </div>
                        <div className="small fw-medium">{appt.service?.name}</div>
                        <div className="small text-secondary">
                          {appt.customer?.name} ({appt.customer?.email})
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-7">
              <div className="se-surface-card p-4 h-100">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="h5 fw-bold se-heading mb-0">Recent Bookings</h2>
                  <Link to="/admin/bookings" className="small fw-semibold text-decoration-none">
                    View all ({stats.totalAppointments ?? 0})
                  </Link>
                </div>

                {!data?.recentAppointments?.length ? (
                  <p className="text-secondary mb-0">No bookings recorded yet.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead>
                        <tr className="small text-secondary">
                          <th>Customer</th>
                          <th>Service</th>
                          <th>Date &amp; Time</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recentAppointments.map((appt) => (
                          <tr key={appt.id}>
                            <td>
                              <div className="fw-medium">{appt.customer?.name || 'Customer'}</div>
                              <div className="small text-secondary">{appt.customer?.email}</div>
                            </td>
                            <td>{appt.service?.name || 'Service'}</td>
                            <td className="small">
                              <div>{formatDisplayDate(appt.appointmentDate)}</div>
                              <div className="text-secondary">{formatTime12h(appt.startTime)}</div>
                            </td>
                            <td>
                              <StatusBadge status={appt.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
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

export default AdminDashboard
