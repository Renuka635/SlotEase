import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api.js'

const AuthContext = createContext(null)
const TOKEN_STORAGE_KEY = 'token'
const USER_STORAGE_KEY = 'user'

function readStoredSession() {
  try {
    const storedToken = window.localStorage.getItem(TOKEN_STORAGE_KEY)
    const storedUser = window.localStorage.getItem(USER_STORAGE_KEY)

    if (storedToken && storedUser) {
      const parsedUser = JSON.parse(storedUser)
      if (parsedUser && typeof parsedUser === 'object' && !Array.isArray(parsedUser)) {
        return { user: parsedUser, token: storedToken, loading: true }
      }
    }

    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    window.localStorage.removeItem(USER_STORAGE_KEY)
  } catch (error) {
    console.error('Unable to restore the saved authentication session.', error)
  }

  return { user: null, token: null, loading: false }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)
  const { user, token, loading } = session

  useEffect(() => {
    let active = true

    const verifySession = async () => {
      if (!token) {
        return
      }
      try {
        const { data } = await api.get('/auth/profile')
        if (!active) return
        if (data?.user) {
          window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user))
          setSession({ user: data.user, token, loading: false })
        } else {
          window.localStorage.removeItem(TOKEN_STORAGE_KEY)
          window.localStorage.removeItem(USER_STORAGE_KEY)
          setSession({ user: null, token: null, loading: false })
        }
      } catch {
        if (!active) return
        window.localStorage.removeItem(TOKEN_STORAGE_KEY)
        window.localStorage.removeItem(USER_STORAGE_KEY)
        setSession({ user: null, token: null, loading: false })
      }
    }

    verifySession()

    const handleUnauthorized = () => {
      setSession({ user: null, token: null, loading: false })
    }

    window.addEventListener('slotease:unauthorized', handleUnauthorized)
    return () => {
      active = false
      window.removeEventListener('slotease:unauthorized', handleUnauthorized)
    }
  }, [token])

  const login = useCallback(async (credentials) => {
    setSession((current) => ({ ...current, loading: true }))
    try {
      const { data } = await api.post('/auth/login', credentials)
      if (!data?.token || !data?.user) {
        throw new Error('The server returned an invalid login response.')
      }

      window.localStorage.setItem(TOKEN_STORAGE_KEY, data.token)
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user))
      setSession({ user: data.user, token: data.token, loading: false })
      return data.user
    } catch (error) {
      setSession((current) => ({ ...current, loading: false }))
      throw error
    }
  }, [])

  const register = useCallback(async (details) => {
    setSession((current) => ({ ...current, loading: true }))
    try {
      const { data } = await api.post('/auth/register', details)
      return data.user
    } finally {
      setSession((current) => ({ ...current, loading: false }))
    }
  }, [])

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    window.localStorage.removeItem(USER_STORAGE_KEY)
    setSession({ user: null, token: null, loading: false })
  }, [])

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// The provider and its matching hook are intentionally colocated.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }
  return context
}
