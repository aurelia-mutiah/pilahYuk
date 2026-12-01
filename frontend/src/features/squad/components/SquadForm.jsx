import Icon from '../../../components/icons/Icon'
import ErrorBanner from '../../../components/ui/ErrorBanner'
import AuthFormFooter from '../../auth/components/AuthFormFooter'
import FormField from '../../auth/components/FormField'
import useSquadForm from '../useSquadForm'

export default function SquadForm({ label, name, placeholder, maxLength, submitLabel, validate, request, successMessage }) {
  const { value, fieldError, formError, submitting, handleChange, handleSubmit } = useSquadForm({
    validate, request, successMessage,
  })

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && <ErrorBanner message={formError} />}
      <FormField
        label={label} name={name} value={value} onChange={handleChange} error={fieldError}
        placeholder={placeholder} maxLength={maxLength} autoComplete="off"
      />
      <AuthFormFooter submitting={submitting} submitLabel={<>{submitLabel} <Icon name="arrow" /></>} />
    </form>
  )
}
