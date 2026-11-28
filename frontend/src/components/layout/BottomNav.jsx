import { NavLink } from 'react-router-dom'
import Icon from '../icons/Icon'
import { APP_NAV_ITEMS } from '../../constants/routes'
import './BottomNav.css'

const BOTTOM_NAV_ITEMS = APP_NAV_ITEMS.filter((item) => item.icon)

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Navigasi mobile">
      {BOTTOM_NAV_ITEMS.map(({ to, label, icon }) => (
        <NavLink key={to} to={to} end>
          <Icon name={icon} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
