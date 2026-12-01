import { useId } from 'react'

export default function FormField({ label, error, ...inputProps }) {
  const errorId = useId()

  return (
    <label className="form-field">
      {label}
      <input aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} {...inputProps} />
      {error && <span className="field-error" id={errorId}>{error}</span>}
    </label>
  )
}
