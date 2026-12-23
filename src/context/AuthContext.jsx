import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { accountRequest } from '../utils/accountApi'

const AuthContext = createContext(null)

async function requestAuth(path, options = {}) {
  const response = await fetch(`/api/auth${path}`, {
    ...options,
    credentials: 'same-origin',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  if (response.status === 204) return {}
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error(`Authentication service returned an unexpected response (${response.status}).`)
  }
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Authentication request failed.')
  return result
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    let active = true
    requestAuth('/session')
      .then(({ user: currentUser }) => {
        if (!active) return
        setUser(currentUser)
        setSessionError('')
        setIsLoading(false)
      })
      .catch(() => {
        if (!active) return
        setUser(null)
        setSessionError('The authentication service is unavailable. Please try again later.')
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function login(credentials) {
    const result = await requestAuth('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    setUser(result.user)
    setSessionError('')
    return result.user
  }

  async function register(details) {
    const result = await requestAuth('/register', {
      method: 'POST',
      body: JSON.stringify(details),
    })
    setUser(result.user)
    setSessionError('')
    return result.user
  }

  async function logout() {
    await requestAuth('/logout', { method: 'POST' })
    setUser(null)
    setSessionError('')
  }

  async function updateProfile(profile) {
    const result = await accountRequest('/profile', {
      method: 'PATCH',
      body: JSON.stringify(profile),
    })
    setUser(result.user)
    return result.user
  }

  const value = useMemo(() => ({
    user,
    isLoading,
    sessionError,
    login,
    register,
    logout,
    updateProfile,
  }), [user, isLoading, sessionError])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider.')
  return context
}
