import { useEffect, useMemo, useState } from 'react'
import { Calendar, CheckCircle2, Clock, Info } from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import LoadingState from '../components/common/LoadingState.jsx'
import PageHeader from '../components/common/PageHeader.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  createAppointment,
  fetchAvailableSlots,
  fetchServices,
} from '../services/slotEaseApi.js'
import {
  formatCurrency,
  formatDisplayDate,
  formatDuration,
  formatTime12h,
  getTodayDateInputValue,
} from '../utils/formatters.js'

function BookAppointmentPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const preselectedServiceId = searchParams.get('serviceId') || ''

  const [services, setServices] = useState([])
  const [servicesLoading, setServicesLoading] = useState(true)

  const [selectedServiceId, setSelectedServiceId] = useState(preselectedServiceId)
  const [selectedDate, setSelectedDate] = useState(getTodayDateInputValue)
  const [slotsData, setSlotsData] = useState(null)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState('')
  const [notes, setNotes] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [bookedAppointment, setBookedAppointment] = useState(null)

  useEffect(() => {
    let active = true
    const loadServices = async () => {
      try {
        const list = await fetchServices()
        if (!active) return
        setServices(list)
        if (list.length > 0) {
          setSelectedServiceId((current) => {
            if (current && list.some((s) => s.id === current)) return current
            if (preselectedServiceId && list.some((s) => s.id === preselectedServiceId)) {
              return preselectedServiceId
            }
            return list[0].id
          })
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load services.')
      } finally {
        if (active) setServicesLoading(false)
      }
    }
    loadServices()
    return () => {
      active = false
    }
  }, [preselectedServiceId])

  useEffect(() => {
    let active = true
    const loadSlots = async () => {
      if (!selectedServiceId || !selectedDate) {
        setSlotsData(null)
        return
      }
      setSlotsLoading(true)
      setSelectedSlot('')
      setError('')
      try {
        const result = await fetchAvailableSlots({
          serviceId: selectedServiceId,
          date: selectedDate,
        })
        if (active) setSlotsData(result)
      } catch (err) {
        if (active) {
          setSlotsData(null)
          setError(err.message || 'Unable to load time slots for the selected date.')
        }
      } finally {
        if (active) setSlotsLoading(false)
      }
    }
    loadSlots()
    return () => {
      active = false
    }
  }, [selectedServiceId, selectedDate])

  const selectedService = useMemo(
    () => services.find((svc) => svc.id === selectedServiceId) || null,
    [services, selectedServiceId],
  )

  const handleBook = async (event) => {
    event.preventDefault()
    setError('')
    setBookedAppointment(null)

    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }

    if (!selectedServiceId || !selectedDate || !selectedSlot) {
      setError('Please choose a service, date, and available time slot.')
      return
    }

    setSubmitting(true)
    try {
      const response = await createAppointment({
        serviceId: selectedServiceId,
        appointmentDate: selectedDate,
        startTime: selectedSlot,
        notes: notes.trim(),
      })
      setBookedAppointment(response.appointment)
      setSelectedSlot('')
      setNotes('')
      const refreshed = await fetchAvailableSlots({
        serviceId: selectedServiceId,
        date: selectedDate,
      })
      setSlotsData(refreshed)
    } catch (err) {
      setError(err.message || 'Unable to confirm your booking. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const availableSlotCount = slotsData?.slots?.filter((s) => s.available).length || 0

  return (
    <div className="container py-4 py-md-5">
      <PageHeader
        eyebrow="Schedule a Visit"
        title="Book an Appointment"
        subtitle="Pick your service, choose a date, and reserve an open time slot."
      />

      {servicesLoading ? (
        <LoadingState message="Preparing booking options…" />
      ) : services.length === 0 ? (
        <div className="se-surface-card p-5 text-center">
          <h2 className="h5 fw-bold se-heading">No bookable services available</h2>
          <p className="text-secondary mb-0">
            Please check back later once services are added.
          </p>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <form className="se-surface-card p-4 p-md-5" onSubmit={handleBook}>
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {bookedAppointment && (
                <div className="alert alert-success d-flex align-items-start gap-2" role="status">
                  <CheckCircle2 size={20} className="flex-shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <strong>Appointment confirmed!</strong>{' '}
                    {bookedAppointment.service?.name} on{' '}
                    {formatDisplayDate(bookedAppointment.appointmentDate)} at{' '}
                    {formatTime12h(bookedAppointment.startTime)}.{' '}
                    <Link to="/my-appointments" className="alert-link">
                      View My Appointments
                    </Link>
                  </div>
                </div>
              )}

              <div className="mb-4">
                <label htmlFor="booking-service" className="form-label fw-semibold se-heading">
                  1. Select Service
                </label>
                <select
                  id="booking-service"
                  className="form-select form-select-lg"
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                >
                  {services.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.name} — {formatDuration(svc.duration)} ({formatCurrency(svc.price)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label htmlFor="booking-date" className="form-label fw-semibold se-heading">
                  2. Select Date
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-white">
                    <Calendar size={18} className="text-secondary" aria-hidden="true" />
                  </span>
                  <input
                    id="booking-date"
                    type="date"
                    className="form-control form-control-lg"
                    min={getTodayDateInputValue()}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="form-label fw-semibold se-heading mb-0">
                    3. Choose an Available Time Slot
                  </span>
                  {slotsData?.workingHours && (
                    <span className="small text-secondary">
                      Hours: {formatTime12h(slotsData.workingHours.startTime)} –{' '}
                      {formatTime12h(slotsData.workingHours.endTime)}
                    </span>
                  )}
                </div>

                {slotsLoading ? (
                  <div className="p-4 border rounded-3 text-center text-secondary">
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    Checking available slots…
                  </div>
                ) : !slotsData || !slotsData.isDayAvailable ? (
                  <div className="p-4 border rounded-3 bg-light text-secondary d-flex align-items-center gap-2">
                    <Info size={18} aria-hidden="true" />
                    <span>{slotsData?.message || 'No availability on the selected date.'}</span>
                  </div>
                ) : slotsData.slots.length === 0 || availableSlotCount === 0 ? (
                  <div className="p-4 border rounded-3 bg-light text-secondary d-flex align-items-center gap-2">
                    <Info size={18} aria-hidden="true" />
                    <span>All slots are booked or passed for this date. Please select another day.</span>
                  </div>
                ) : (
                  <div className="d-flex flex-wrap gap-2">
                    {slotsData.slots.map((slot) => (
                      <button
                        key={slot.startTime}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedSlot(slot.startTime)}
                        className={`se-slot-btn ${
                          selectedSlot === slot.startTime ? 'selected' : ''
                        }`}
                      >
                        {formatTime12h(slot.startTime)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mb-4">
                <label htmlFor="booking-notes" className="form-label fw-semibold se-heading">
                  4. Notes <span className="text-secondary fw-normal">(optional)</span>
                </label>
                <textarea
                  id="booking-notes"
                  className="form-control"
                  rows={3}
                  maxLength={300}
                  placeholder="Anything helpful to share ahead of your visit…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {user ? (
                <button
                  type="submit"
                  className="btn se-btn-primary btn-lg w-100"
                  disabled={submitting || !selectedSlot}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                      Confirming appointment…
                    </>
                  ) : (
                    'Confirm Appointment'
                  )}
                </button>
              ) : (
                <div className="alert alert-light border d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-0">
                  <span className="small text-secondary">
                    Sign in with your customer account to finalize your booking.
                  </span>
                  <Link
                    to="/login"
                    state={{ from: location }}
                    className="btn btn-sm se-btn-primary"
                  >
                    Sign in to book
                  </Link>
                </div>
              )}
            </form>
          </div>

          <div className="col-lg-4">
            <aside className="se-surface-card p-4 position-sticky" style={{ top: '5.5rem' }}>
              <p className="text-uppercase small fw-semibold se-eyebrow mb-2">
                Booking Summary
              </p>
              {selectedService ? (
                <>
                  <h2 className="h5 fw-bold se-heading mb-1">{selectedService.name}</h2>
                  <p className="text-secondary small mb-3">
                    {selectedService.description || 'Scheduled appointment session.'}
                  </p>

                  <dl className="row mb-0 small g-2 border-top pt-3">
                    <dt className="col-5 text-secondary">Duration</dt>
                    <dd className="col-7 text-end fw-medium mb-1 d-flex justify-content-end align-items-center gap-1">
                      <Clock size={14} aria-hidden="true" />
                      {formatDuration(selectedService.duration)}
                    </dd>

                    <dt className="col-5 text-secondary">Date</dt>
                    <dd className="col-7 text-end fw-medium mb-1">
                      {selectedDate ? formatDisplayDate(selectedDate) : '—'}
                    </dd>

                    <dt className="col-5 text-secondary">Time</dt>
                    <dd className="col-7 text-end fw-medium mb-1">
                      {selectedSlot ? formatTime12h(selectedSlot) : 'Select a slot'}
                    </dd>

                    <dt className="col-5 text-secondary border-top pt-2 mt-2">Price</dt>
                    <dd className="col-7 text-end fw-bold fs-5 text-primary border-top pt-2 mt-2 mb-0">
                      {formatCurrency(selectedService.price)}
                    </dd>
                  </dl>
                </>
              ) : (
                <p className="text-secondary small mb-0">Select a service to view summary.</p>
              )}
            </aside>
          </div>
        </div>
      )}
    </div>
  )
}

export default BookAppointmentPage
