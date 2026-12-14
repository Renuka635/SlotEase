export const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

export function formatCurrency(amount) {
  const num = Number(amount || 0)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num)
}

export function formatDuration(minutes) {
  const mins = Number(minutes || 0)
  if (mins < 60) return `${mins} min`
  const hours = Math.floor(mins / 60)
  const remainder = mins % 60
  return remainder === 0 ? `${hours} hr` : `${hours} hr ${remainder} min`
}

export function formatTime12h(timeStr) {
  if (!timeStr || !timeStr.includes(':')) return timeStr || ''
  const [hourStr, minuteStr] = timeStr.split(':')
  const hour = Number(hourStr)
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hour12}:${minuteStr} ${suffix}`
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return ''
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function getTodayDateInputValue() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isUpcomingAppointment(appointment) {
  if (!appointment || appointment.status !== 'confirmed') return false
  const todayStr = getTodayDateInputValue()
  if (appointment.appointmentDate > todayStr) return true
  if (appointment.appointmentDate < todayStr) return false

  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const [h, m] = (appointment.startTime || '00:00').split(':').map(Number)
  return h * 60 + m > nowMinutes
}
