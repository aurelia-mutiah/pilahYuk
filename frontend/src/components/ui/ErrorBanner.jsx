import Icon from '../icons/Icon'
import './ErrorBanner.css'

export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner" role="alert">
      <Icon name="alert" size="sm" />
      <span>{message}</span>
      {onRetry && (
        <button className="btn light small" type="button" onClick={onRetry}>Coba lagi</button>
      )}
    </div>
  )
}
