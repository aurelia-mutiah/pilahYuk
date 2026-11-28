import { useState } from 'react'
import { mapAuthError } from './authErrors'

function normalize(values) {
  const normalized = { ...values, email: values.email.trim().toLowerCase() }
  if (values.name !== undefined) normalized.name = values.name.trim()
  return normalized
}

export default function useAuthForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const normalized = normalize(values)
    const errors = validate(normalized)
    setFieldErrors(errors)
    setFormError('')
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      await onSubmit(normalized)
    } catch (error) {
      const mapped = mapAuthError(error)
      setFieldErrors(mapped.fieldErrors)
      setFormError(mapped.formError)
    } finally {
      setSubmitting(false)
    }
  }

  return { values, fieldErrors, formError, submitting, handleChange, handleSubmit }
}
