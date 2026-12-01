import { Link, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../icons/Icon'
import AppLink from '../ui/AppLink'
import Button from '../ui/Button'
import logo from '../../assets/brand/logo.svg'
import useAuth from '../../hooks/useAuth'
import useMobileMenu from '../../hooks/useMobileMenu'
import useScrolled from '../../hooks/useScrolled'
import { NAV_ITEMS, ROUTES } from '../../constants/routes'
import './SiteHeader.css'

export default function SiteHeader() {
  const { open, close, toggle, navRef, menuBtnRef } = useMobileMenu()
  const scrolled = useScrolled()
  const { user, status, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  async function handleLogout() {
    close()
    await logout()
    navigate(ROUTES.LOGIN)
  }

  function handleNavClick(href) {
    close()
    // Link ke rute yang sama tidak menggulir; Beranda di landing harus kembali ke atas.
    if (href === ROUTES.LANDING && pathname === ROUTES.LANDING) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Selama sesi dipulihkan, slot dikosongkan agar Masuk/Daftar tidak berkedip.
  function renderAuth(mobile) {
    if (status === 'loading') return null
    const small = mobile ? undefined : 'small'
    const slot = mobile ? undefined : 'auth-desktop'

    if (status === 'authenticated') {
      return (
        <>
          <span className={mobile ? 'user-name nav-user' : 'user-name auth-desktop'}>{user.name}</span>
          <Button size={small} className={slot} href={ROUTES.HOME} onClick={close}>Buka aplikasi</Button>
          <button
            className={`btn light${mobile ? '' : ' small auth-desktop'}`}
            type="button"
            onClick={handleLogout}
          >
            Keluar
          </button>
        </>
      )
    }

    return (
      <>
        <Button variant="light" size={small} className={slot} href={ROUTES.LOGIN} onClick={close}>Masuk</Button>
        <Button size={small} className={slot} href={ROUTES.REGISTER} onClick={close}>Daftar</Button>
      </>
    )
  }

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`} id="top">
      <div className="header-inner">
        <Link to={ROUTES.LANDING} className="brand" aria-label="PilahYuk, ke beranda" onClick={() => handleNavClick(ROUTES.LANDING)}>
          <img className="brand-mark" src={logo} alt="" aria-hidden="true" width="33" height="36" />
          PilahYuk
        </Link>

        <nav className={`nav${open ? ' open' : ''}`} id="site-nav" aria-label="Navigasi utama" ref={navRef}>
          {NAV_ITEMS.map((item) => {
            const active = item.href === pathname
            return (
              <AppLink
                key={item.label}
                href={item.href}
                className={active ? 'active' : undefined}
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNavClick(item.href)}
              >
                {item.label}
              </AppLink>
            )
          })}

          <div className="nav-auth">{renderAuth(true)}</div>
        </nav>

        <div className="header-right">
          <AppLink className="icon-btn search-toggle" href={ROUTES.EDUKASI} aria-label="Cari panduan dan edukasi">
            <Icon name="search" />
          </AppLink>
          {renderAuth(false)}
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
