import { useState } from 'react'
import useAuth from '../../../hooks/useAuth'

export default function ProfileCard() {
  const { user, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  // ProtectedRoute mengarahkan ke /login begitu sesi dikosongkan.
  async function handleLogout() {
    setLoggingOut(true)
    await logout()
  }

  return (
    <div className="profile-layout">
      <div className="profile-card">
        <div className="profile-face" aria-hidden="true">{user.name[0]}</div>
        <h2>{user.name}</h2>
        <p>{user.email}</p>
        <div className="profile-actions">
          <button className="btn light" type="button" onClick={handleLogout} disabled={loggingOut}>
            Keluar dari Akun
          </button>
        </div>
      </div>
    </div>
  )
}
