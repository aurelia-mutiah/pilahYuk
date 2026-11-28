import { Link, NavLink } from 'react-router-dom'
import Icon from '../icons/Icon'
import logo from '../../assets/brand/logo.svg'
import useMobileMenu from '../../hooks/useMobileMenu'
import { APP_NAV_ITEMS, ROUTES } from '../../constants/routes'
import './SiteHeader.css'
import './AppHeader.css'

export default function AppHeader({ userName }) {
  const { open, close, toggle, navRef, menuBtnRef } = useMobileMenu()
  const initial = (userName || 'P')[0]

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to={ROUTES.HOME} className="brand" aria-label="PilahYuk, ke beranda" onClick={close}>
          <img className="brand-mark" src={logo} alt="" aria-hidden="true" width="33" height="36" />
          PilahYuk
        </Link>

        <nav className={`nav${open ? ' open' : ''}`} id="app-nav" aria-label="Navigasi utama" ref={navRef}>
          {APP_NAV_ITEMS.map(({ to, label }) => (
            <NavLink key={to} to={to} end onClick={close}>{label}</NavLink>
          ))}
        </nav>

        <div className="header-right">
          <Link className="icon-btn avatar-btn" to={ROUTES.PROFILE} aria-label="Profil" title="Profil">{initial}</Link>
          <button
            className="icon-btn mobile-menu"
            type="button"
            ref={menuBtnRef}
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            aria-controls="app-nav"
            onClick={toggle}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  )
}
