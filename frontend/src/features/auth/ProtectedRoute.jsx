import { Navigate, Outlet } from 'react-router-dom'
import Loading from '../../components/ui/Loading'
import { ROUTES } from '../../constants/routes'
import useAuth from '../../hooks/useAuth'

export default function ProtectedRoute() {
  const { status } = useAuth()

  if (status === 'loading') return <Loading />
  if (status === 'guest') return <Navigate to={ROUTES.LOGIN} replace />
  return <Outlet />
}
