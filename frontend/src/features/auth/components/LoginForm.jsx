import { Link, useLocation } from 'react-router-dom'
import Icon from '../../../components/icons/Icon'
import { ROUTES } from '../../../constants/routes'
import { PASSWORD_MIN_LENGTH, validateLogin } from '../../../utils/validation'
import useAuth from '../../../hooks/useAuth'
import useAuthForm from '../useAuthForm'
import AuthFormFooter from './AuthFormFooter'
import AuthFormMessage from './AuthFormMessage'
import FormField from './FormField'

export default function LoginForm() {
  const { login } = useAuth()
  const { state } = useLocation()
  // Pengalihan ke /home dilakukan PublicOnlyRoute begitu sesi terbentuk.
  const { values, fieldErrors, formError, submitting, handleChange, handleSubmit } = useAuthForm({
    initialValues: { email: '', password: '' },
    validate: validateLogin,
    onSubmit: login,
  })

  return (
    <>
      <AuthFormMessage error={formError} notice={state?.notice} />
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Email" name="email" type="email" value={values.email} onChange={handleChange}
          error={fieldErrors.email} autoComplete="email" placeholder="nama@email.com"
        />
        <FormField
          label="Kata sandi" name="password" type="password" value={values.password} onChange={handleChange}
          error={fieldErrors.password} autoComplete="current-password" placeholder={`Minimal ${PASSWORD_MIN_LENGTH} karakter`}
        />
        <AuthFormFooter submitting={submitting} submitLabel={<>Masuk <Icon name="arrow" /></>} />
      </form>
      <p className="auth-switch">
        Belum punya akun? <Link to={ROUTES.REGISTER}>Daftar di sini</Link>
      </p>
    </>
  )
}
