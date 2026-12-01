import ErrorBanner from '../../../components/ui/ErrorBanner'

export default function AuthFormMessage({ error, notice }) {
  if (error) return <ErrorBanner message={error} />
  if (notice) return <div className="auth-notice" role="status">{notice}</div>
  return null
}
