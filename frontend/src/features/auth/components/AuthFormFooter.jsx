export default function AuthFormFooter({ submitting, submitLabel }) {
  return (
    <button className="btn full" type="submit" disabled={submitting} aria-busy={submitting}>
      {submitLabel}
    </button>
  )
}
