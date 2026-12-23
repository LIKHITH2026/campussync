import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import { getApiError } from '../services/api'

const AuthContext = createContext(null)
const TOKEN_KEY = 'campussync_token'

function extractToken(payload) {
  return payload?.token || payload?.accessToken || payload?.data?.token || payload?.data?.accessToken || payload?.data?.data?.token || null
}

function extractUser(payload) {
  const candidates = [
    payload?.user,
    payload?.data?.user,
    payload?.data?.data?.user,
    payload?.data,
    payload,
  ]
  return candidates.find((item) => item && typeof item === 'object' && (item.email || item.role || item.name || item._id || item.id)) || null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const token = localStorage.getItem(TOKEN_KEY)

    if (!token) {
      setLoading(false)
      return () => { active = false }
    }

    api.get('/auth/me')
      .then(({ data }) => {
        if (active) setUser(extractUser(data))
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [])

  const login = useCallback(async (credentials) => {
    try {
      const { data } = await api.post('/auth/login', credentials)
      const token = extractToken(data)
      if (!token) {
        throw new Error('The login response did not include a token. Check the backend login response format.')
      }

      localStorage.setItem(TOKEN_KEY, token)
      let loggedInUser = extractUser(data)

      if (!loggedInUser) {
        const profileResponse = await api.get('/auth/me')
        loggedInUser = extractUser(profileResponse.data)
      }

      if (!loggedInUser) {
        localStorage.removeItem(TOKEN_KEY)
        throw new Error('Login succeeded, but the backend did not return a user profile from /auth/me.')
      }

      setUser(loggedInUser)
      return loggedInUser
    } catch (error) {
      throw new Error(getApiError(error))
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
  }), [user, loading, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
