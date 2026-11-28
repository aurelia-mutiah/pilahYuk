import { Navigate, Outlet } from 'react-router-dom'
import Loading from '../../components/ui/Loading'
import { ROUTES } from '../../constants/routes'
import useAuth from '../../hooks/useAuth'

export default function PublicOnlyRoute() {
  const { status } = useAuth()

  if (status === 'loading') return <Loading />
  if (status === 'authenticated') return <Navigate to={ROUTES.HOME} replace />
  return <Outlet />
}
