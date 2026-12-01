import { Link } from 'react-router-dom'
import authArt from '../../../assets/illustrations/auth-art.webp'
import logo from '../../../assets/brand/logo.svg'
import { ROUTES } from '../../../constants/routes'
import '../auth.css'

export default function AuthLayout({ artTitle, artText, title, description, children }) {
  return (
    <div className="auth-layout">
      <div className="auth-art">
        <Link to={ROUTES.LANDING} className="brand">
          <img className="brand-mark" src={logo} alt="" aria-hidden="true" width="33" height="36" />
          PilahYuk
        </Link>
        <h2>{artTitle} <span className="accent">PilahYuk</span></h2>
        <p>{artText}</p>
        <img src={authArt} alt="" />
      </div>
      <div className="auth-form">
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
      </div>
    </div>
  )
}
