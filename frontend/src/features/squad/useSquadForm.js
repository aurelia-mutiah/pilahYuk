import { useState } from 'react'
import useAuth from '../../hooks/useAuth'
import useToast from '../../hooks/useToast'
import { describeSquadError } from './squadErrors'

export default function useSquadForm({ validate, request, successMessage }) {
  const { refresh } = useAuth()
  const toast = useToast()
  const [value, setValue] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event) {
    setValue(event.target.value)
    setFieldError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const trimmed = value.trim()
    const invalid = validate(trimmed)
    setFieldError(invalid)
    setFormError('')
    if (invalid) return

    setSubmitting(true)
    try {
      await request(trimmed)
      toast(successMessage)
      await refresh()
    } catch (error) {
      setFormError(describeSquadError(error))
      // Data sesi di klien tertinggal; sinkronkan agar halaman pindah ke Detail Squad.
      if (error.code === 'ALREADY_IN_SQUAD') refresh().catch(() => {})
    } finally {
      setSubmitting(false)
    }
  }

  return { value, fieldError, formError, submitting, handleChange, handleSubmit }
}
