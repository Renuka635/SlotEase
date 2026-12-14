import api from './api.js'

export const fetchServices = async ({ includeInactive = false } = {}) => {
  const params = includeInactive ? { includeInactive: 'true' } : undefined
  const { data } = await api.get('/services', { params })
  return data.services || []
}

export const createService = async (payload) => {
  const { data } = await api.post('/services', payload)
  return data
}

export const updateService = async (id, payload) => {
  const { data } = await api.put(`/services/${id}`, payload)
  return data
}

export const deleteService = async (id) => {
  const { data } = await api.delete(`/services/${id}`)
  return data
}

export const fetchAvailability = async () => {
  const { data } = await api.get('/availability')
  return data.availability || []
}

export const createAvailability = async (payload) => {
  const { data } = await api.post('/availability', payload)
  return data
}

export const updateAvailability = async (id, payload) => {
  const { data } = await api.put(`/availability/${id}`, payload)
  return data
}

export const fetchAvailableSlots = async ({ serviceId, date }) => {
  const { data } = await api.get('/availability/slots', {
    params: { serviceId, date },
  })
  return data
}

export const createAppointment = async (payload) => {
  const { data } = await api.post('/appointments', payload)
  return data
}

export const fetchMyAppointments = async () => {
  const { data } = await api.get('/appointments/my')
  return data.appointments || []
}

export const fetchAllAppointments = async (filters = {}) => {
  const params = {}
  if (filters.status && filters.status !== 'all') params.status = filters.status
  if (filters.date) params.date = filters.date
  const { data } = await api.get('/appointments', { params })
  return data.appointments || []
}

export const cancelAppointment = async (id) => {
  const { data } = await api.patch(`/appointments/${id}/cancel`)
  return data
}

export const updateAppointmentStatus = async (id, status) => {
  const { data } = await api.patch(`/appointments/${id}/status`, { status })
  return data
}

export const fetchAdminDashboard = async () => {
  const { data } = await api.get('/dashboard')
  return data
}
