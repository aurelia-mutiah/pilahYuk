import { Route, Routes } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import NotFoundPage from './pages/NotFoundPage'
import PlaceholderPage from './pages/PlaceholderPage'
import AppLayout from './components/layout/AppLayout'
import PublicLayout from './components/layout/PublicLayout'
import { ToastProvider } from './components/ui/Toast'
import { APP_NAV_ITEMS, ROUTE_LABELS, ROUTES } from './constants/routes'

const PUBLIC_PLACEHOLDER_ROUTES = [ROUTES.LOGIN, ROUTES.REGISTER, ROUTES.EDUKASI, ROUTES.PANDUAN, ROUTES.TENTANG]

function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path={ROUTES.LANDING} element={<LandingPage />} />
        <Route element={<PublicLayout />}>
          {PUBLIC_PLACEHOLDER_ROUTES.map((path) => (
            <Route key={path} path={path} element={<PlaceholderPage title={ROUTE_LABELS[path]} />} />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        {/* TODO(feature/fe-auth): bungkus rute ini dengan ProtectedRoute */}
        <Route element={<AppLayout />}>
          {APP_NAV_ITEMS.map(({ to, label }) => (
            <Route key={to} path={to} element={<PlaceholderPage title={label} />} />
          ))}
        </Route>
      </Routes>
    </ToastProvider>
  )
}

export default App
