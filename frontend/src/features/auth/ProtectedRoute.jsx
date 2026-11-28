import { Navigate, Outlet } from 'react-router-dom'
import Loading from '../../components/ui/Loading'
import { ROUTES } from '../../constants/routes'
import useAuth from '../../hooks/useAuth'

const SESSION_EXPIRED_NOTICE = 'Sesi kamu berakhir, silakan masuk lagi.'

export default function ProtectedRoute() {
  const { status, sessionExpired } = useAuth()

  if (status === 'loading') return <Loading />
  if (status === 'guest') {
    return <Navigate to={ROUTES.LOGIN} replace state={sessionExpired ? { notice: SESSION_EXPIRED_NOTICE } : undefined} />
  }
  return <Outlet />
}
