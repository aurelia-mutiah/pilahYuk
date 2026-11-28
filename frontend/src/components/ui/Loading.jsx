import './Loading.css'

export default function Loading({ label = 'Memuat…' }) {
  return (
    <div className="loading" role="status">
      <div className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  )
}
