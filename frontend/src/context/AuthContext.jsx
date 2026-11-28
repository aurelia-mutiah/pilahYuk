import { useCallback, useEffect, useMemo, useState } from 'react'
import { setUnauthorizedHandler } from '../services/api'
import { getMe, login as loginRequest, logout as logoutRequest } from '../services/auth.service'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')

  const clearSession = useCallback(() => {
    setUser(null)
    setStatus('guest')
  }, [])

  useEffect(() => {
    let active = true
    getMe()
      .then(({ user: restored }) => {
        if (!active) return
        setUser(restored)
        setStatus('authenticated')
      })
      .catch(() => {
        if (active) clearSession()
      })
    return () => { active = false }
  }, [clearSession])

  useEffect(() => {
    setUnauthorizedHandler(clearSession)
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  const login = useCallback(async (credentials) => {
    const { user: loggedIn } = await loginRequest(credentials)
    setUser(loggedIn)
    setStatus('authenticated')
  }, [])

  const logout = useCallback(async () => {
    // Sesi lokal tetap dikosongkan walau backend tidak terjangkau.
    await logoutRequest().catch(() => {})
    clearSession()
  }, [clearSession])

  const value = useMemo(() => ({ user, status, login, logout }), [user, status, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
