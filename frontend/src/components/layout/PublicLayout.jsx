import { Outlet } from 'react-router-dom'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'
import './layout.css'

export default function PublicLayout() {
  return (
    <>
      <a className="skip-link" href="#konten-utama">Lewati ke konten utama</a>
      <SiteHeader />
      <main id="konten-utama" className="app-main">
        <div className="wrap">
          <Outlet />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
