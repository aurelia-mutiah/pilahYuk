import { Outlet } from 'react-router-dom'
import AppHeader from './AppHeader'
import BottomNav from './BottomNav'
import './layout.css'

export default function AppLayout() {
  return (
    <>
      <a className="skip-link" href="#konten-utama">Lewati ke konten utama</a>
      {/* TODO(feature/fe-auth): isi userName dari AuthContext */}
      <AppHeader />
      <main id="konten-utama" className="app-main">
        <div className="wrap">
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </>
  )
}
