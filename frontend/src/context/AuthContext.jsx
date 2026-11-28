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

  const refresh = useCallback(async () => {
    const { user: fresh } = await getMe()
    setUser(fresh)
  }, [])

  const logout = useCallback(async () => {
    // Sesi lokal tetap dikosongkan walau backend tidak terjangkau.
    await logoutRequest().catch(() => {})
    clearSession()
  }, [clearSession])

  const value = useMemo(
    () => ({ user, status, login, logout, refresh }),
    [user, status, login, logout, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
