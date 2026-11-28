import Icon from '../../../components/icons/Icon'

export default function AiStatusBanner({ message, onRetry }) {
  return (
    <div className="ai-status" role="status">
      <Icon name="sparkle" size="sm" />
      <span>{message}</span>
      <button className="btn light small" type="button" onClick={onRetry}>Coba lagi</button>
    </div>
  )
}
