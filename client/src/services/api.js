import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const requestUrl = error.config?.url || ''
    const isAuthAttempt =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')

    if (status === 401 && !isAuthAttempt) {
      window.localStorage.removeItem('token')
      window.localStorage.removeItem('user')
      window.dispatchEvent(new CustomEvent('slotease:unauthorized'))
    }

    const message =
      error.response?.data?.message ||
      (error.request
        ? 'Unable to reach the server. Please try again.'
        : error.message) ||
      'An unexpected error occurred.'

    return Promise.reject(new Error(message, { cause: error }))
  },
)

export default api
