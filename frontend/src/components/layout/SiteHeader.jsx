import Icon from '../icons/Icon'
import AppLink from '../ui/AppLink'
import Button from '../ui/Button'
import logo from '../../assets/brand/logo.svg'
import useMobileMenu from '../../hooks/useMobileMenu'
import useScrolled from '../../hooks/useScrolled'
import { NAV_ITEMS, ROUTES } from '../../constants/routes'
import './SiteHeader.css'

export default function SiteHeader() {
  const { open, close, toggle, navRef, menuBtnRef } = useMobileMenu()
  const scrolled = useScrolled()

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`} id="top">
      <div className="header-inner">
        <a href="#top" className="brand" aria-label="PilahYuk, ke awal halaman">
          <img className="brand-mark" src={logo} alt="" aria-hidden="true" width="33" height="36" />
          PilahYuk
        </a>

        <nav className={`nav${open ? ' open' : ''}`} id="site-nav" aria-label="Navigasi utama" ref={navRef}>
          {NAV_ITEMS.map((item) => (
            <AppLink
              key={item.label}
              href={item.href}
              className={item.active ? 'active' : undefined}
              aria-current={item.active ? 'page' : undefined}
              onClick={close}
            >
              {item.label}
            </AppLink>
          ))}

          <div className="nav-auth">
            <Button variant="light" href={ROUTES.LOGIN} onClick={close}>Masuk</Button>
            <Button href={ROUTES.REGISTER} onClick={close}>Daftar</Button>
          </div>
        </nav>

        <div className="header-right">
          <AppLink className="icon-btn search-toggle" href={ROUTES.EDUKASI} aria-label="Cari panduan dan edukasi">
            <Icon name="search" />
          </AppLink>
          <Button variant="light" size="small" className="auth-desktop" href={ROUTES.LOGIN}>Masuk</Button>
          <Button size="small" className="auth-desktop" href={ROUTES.REGISTER}>Daftar</Button>
          <button
            className="icon-btn mobile-menu"
            type="button"
            ref={menuBtnRef}
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={toggle}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  )
}
