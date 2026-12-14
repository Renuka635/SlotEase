import { useEffect, useState } from 'react'
import { Check, Clock, Sparkles } from 'lucide-react'
import LoadingState from '../../components/common/LoadingState.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import {
  createAvailability,
  fetchAvailability,
  updateAvailability,
} from '../../services/slotEaseApi.js'
import { DAY_NAMES } from '../../utils/formatters.js'

const buildInitialWeek = (records) =>
  DAY_NAMES.map((dayName, dayOfWeek) => {
    const existing = records.find((r) => r.dayOfWeek === dayOfWeek)
    if (existing) {
      return {
        id: existing.id,
        dayOfWeek,
        dayName,
        startTime: existing.startTime,
        endTime: existing.endTime,
        isAvailable: existing.isAvailable,
        saved: true,
      }
    }
    const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5
    return {
      id: null,
      dayOfWeek,
      dayName,
      startTime: '09:00',
      endTime: '17:00',
      isAvailable: isWeekday,
      saved: false,
    }
  })

function AdminAvailabilityPage() {
  const [days, setDays] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingDay, setSavingDay] = useState(null)
  const [savingAll, setSavingAll] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const records = await fetchAvailability()
        if (active) setDays(buildInitialWeek(records))
      } catch (err) {
        if (active) setError(err.message || 'Unable to load availability settings.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const updateDayField = (dayOfWeek, field, value) => {
    setDays((prev) =>
      prev.map((day) =>
        day.dayOfWeek === dayOfWeek ? { ...day, [field]: value } : day,
      ),
    )
  }

  const persistDay = async (day) => {
    if (day.startTime >= day.endTime) {
      throw new Error(`${day.dayName}: End time must be later than start time.`)
    }

    if (day.id) {
      const res = await updateAvailability(day.id, {
        startTime: day.startTime,
        endTime: day.endTime,
        isAvailable: day.isAvailable,
      })
      return res.availability
    }

    const res = await createAvailability({
      dayOfWeek: day.dayOfWeek,
      startTime: day.startTime,
      endTime: day.endTime,
      isAvailable: day.isAvailable,
    })
    return res.availability
  }

  const handleSaveDay = async (day) => {
    setError('')
    setFeedback('')
    setSavingDay(day.dayOfWeek)
    try {
      const savedRecord = await persistDay(day)
      setDays((prev) =>
        prev.map((item) =>
          item.dayOfWeek === day.dayOfWeek
            ? {
                ...item,
                id: savedRecord.id,
                startTime: savedRecord.startTime,
                endTime: savedRecord.endTime,
                isAvailable: savedRecord.isAvailable,
                saved: true,
              }
            : item,
        ),
      )
      setFeedback(`Saved ${day.dayName} schedule.`)
    } catch (err) {
      setError(err.message || `Unable to save ${day.dayName}.`)
    } finally {
      setSavingDay(null)
    }
  }

  const handleSaveAllDays = async () => {
    setError('')
    setFeedback('')
    setSavingAll(true)
    try {
      const updated = []
      for (const day of days) {
        const savedRecord = await persistDay(day)
        updated.push(savedRecord)
      }
      setDays(buildInitialWeek(updated))
      setFeedback('All 7 weekly availability schedules saved.')
    } catch (err) {
      setError(err.message || 'Unable to save weekly schedule.')
    } finally {
      setSavingAll(false)
    }
  }

  return (
    <div className="container py-4 py-md-5">
      <PageHeader
        eyebrow="Schedule Rules"
        title="Working Hours & Availability"
        subtitle="Configure open business days and operating hours used for slot generation."
        actions={
          <button
            type="button"
            className="btn se-btn-primary"
            disabled={loading || savingAll}
            onClick={handleSaveAllDays}
          >
            <Sparkles size={16} aria-hidden="true" />
            {savingAll ? 'Saving all days…' : 'Save Entire Week'}
          </button>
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
        <LoadingState message="Loading weekly schedule…" />
      ) : (
        <div className="se-surface-card overflow-hidden">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
                <tr className="small text-secondary">
                  <th className="ps-4">Day</th>
                  <th>Status</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th className="text-end pe-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {days.map((day) => (
                  <tr key={day.dayOfWeek}>
                    <td className="ps-4">
                      <div className="fw-semibold se-heading">{day.dayName}</div>
                      {!day.saved && (
                        <span className="small text-warning-emphasis">
                          Not saved yet (default preview)
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="form-check form-switch mb-0">
                        <input
                          id={`avail-toggle-${day.dayOfWeek}`}
                          type="checkbox"
                          className="form-check-input"
                          checked={day.isAvailable}
                          onChange={(e) =>
                            updateDayField(day.dayOfWeek, 'isAvailable', e.target.checked)
                          }
                        />
                        <label
                          htmlFor={`avail-toggle-${day.dayOfWeek}`}
                          className="form-check-label small fw-medium"
                        >
                          {day.isAvailable ? 'Open' : 'Closed'}
                        </label>
                      </div>
                    </td>
                    <td>
                      <div className="input-group input-group-sm" style={{ maxWidth: 155 }}>
                        <span className="input-group-text bg-white">
                          <Clock size={14} aria-hidden="true" />
                        </span>
                        <input
                          type="time"
                          className="form-control"
                          aria-label={`${day.dayName} start time`}
                          value={day.startTime}
                          onChange={(e) =>
                            updateDayField(day.dayOfWeek, 'startTime', e.target.value)
                          }
                        />
                      </div>
                    </td>
                    <td>
                      <div className="input-group input-group-sm" style={{ maxWidth: 155 }}>
                        <span className="input-group-text bg-white">
                          <Clock size={14} aria-hidden="true" />
                        </span>
                        <input
                          type="time"
                          className="form-control"
                          aria-label={`${day.dayName} end time`}
                          value={day.endTime}
                          onChange={(e) =>
                            updateDayField(day.dayOfWeek, 'endTime', e.target.value)
                          }
                        />
                      </div>
                    </td>
                    <td className="text-end pe-4">
                      <button
                        type="button"
                        className="btn btn-sm se-btn-outline d-inline-flex align-items-center gap-1"
                        disabled={savingDay === day.dayOfWeek || savingAll}
                        onClick={() => handleSaveDay(day)}
                      >
                        <Check size={14} aria-hidden="true" />
                        {savingDay === day.dayOfWeek ? 'Saving…' : 'Save'}
                      </button>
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

export default AdminAvailabilityPage
