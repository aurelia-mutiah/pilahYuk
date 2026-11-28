import { Outlet } from 'react-router-dom'
import AppHeader from './AppHeader'
import BottomNav from './BottomNav'
import useAuth from '../../hooks/useAuth'
import './layout.css'

export default function AppLayout() {
  const { user } = useAuth()

  return (
    <>
      <a className="skip-link" href="#konten-utama">Lewati ke konten utama</a>
      <AppHeader userName={user.name} />
      <main id="konten-utama" className="app-main">
        <div className="wrap">
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </>
  )
}
