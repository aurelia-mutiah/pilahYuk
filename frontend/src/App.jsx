import { Route, Routes } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import HistoryPage from './pages/HistoryPage'
import HomePage from './pages/HomePage'
import LeaderboardPage from './pages/LeaderboardPage'
import NotFoundPage from './pages/NotFoundPage'
import PlaceholderPage from './pages/PlaceholderPage'
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import RegisterPage from './pages/RegisterPage'
import SquadPage from './pages/SquadPage'
import AppLayout from './components/layout/AppLayout'
import PublicLayout from './components/layout/PublicLayout'
import { ToastProvider } from './components/ui/Toast'
import { APP_NAV_ITEMS, ROUTE_LABELS, ROUTES } from './constants/routes'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './features/auth/ProtectedRoute'
import PublicOnlyRoute from './features/auth/PublicOnlyRoute'

const PUBLIC_PLACEHOLDER_ROUTES = [ROUTES.EDUKASI, ROUTES.PANDUAN, ROUTES.TENTANG]
const IMPLEMENTED_APP_ROUTES = [ROUTES.HOME, ROUTES.PROFILE, ROUTES.HISTORY, ROUTES.DASHBOARD, ROUTES.SQUAD, ROUTES.LEADERBOARD]
const APP_PLACEHOLDER_ITEMS = APP_NAV_ITEMS.filter(({ to }) => !IMPLEMENTED_APP_ROUTES.includes(to))

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          <Route path={ROUTES.LANDING} element={<LandingPage />} />
          <Route element={<PublicLayout />}>
            <Route element={<PublicOnlyRoute />}>
              <Route path={ROUTES.LOGIN} element={<LoginPage />} />
              <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            </Route>
            {PUBLIC_PLACEHOLDER_ROUTES.map((path) => (
              <Route key={path} path={path} element={<PlaceholderPage title={ROUTE_LABELS[path]} />} />
            ))}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              {APP_PLACEHOLDER_ITEMS.map(({ to, label }) => (
                <Route key={to} path={to} element={<PlaceholderPage title={label} />} />
              ))}
              <Route path={ROUTES.HOME} element={<HomePage />} />
              <Route path={ROUTES.HISTORY} element={<HistoryPage />} />
              <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
              <Route path={ROUTES.SQUAD} element={<SquadPage />} />
              <Route path={ROUTES.LEADERBOARD} element={<LeaderboardPage />} />
              <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </ToastProvider>
  )
}

export default App
