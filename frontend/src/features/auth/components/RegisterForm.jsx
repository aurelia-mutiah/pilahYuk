import { Link, useNavigate } from 'react-router-dom'
import Icon from '../../../components/icons/Icon'
import { ROUTES } from '../../../constants/routes'
import { register } from '../../../services/auth.service'
import { PASSWORD_MIN_LENGTH, validateRegister } from '../../../utils/validation'
import useAuthForm from '../useAuthForm'
import AuthFormFooter from './AuthFormFooter'
import AuthFormMessage from './AuthFormMessage'
import FormField from './FormField'

export const REGISTER_SUCCESS_NOTICE = 'Registrasi berhasil, silakan login'

export default function RegisterForm() {
  const navigate = useNavigate()
  const { values, fieldErrors, formError, submitting, handleChange, handleSubmit } = useAuthForm({
    initialValues: { name: '', email: '', password: '', confirm: '' },
    validate: validateRegister,
    onSubmit: async ({ name, email, password }) => {
      await register({ name, email, password })
      navigate(ROUTES.LOGIN, { state: { notice: REGISTER_SUCCESS_NOTICE } })
    },
  })

  return (
    <>
      <AuthFormMessage error={formError} />
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Nama lengkap" name="name" value={values.name} onChange={handleChange}
          error={fieldErrors.name} autoComplete="name" placeholder="Masukkan nama lengkap"
        />
        <FormField
          label="Email" name="email" type="email" value={values.email} onChange={handleChange}
          error={fieldErrors.email} autoComplete="email" placeholder="nama@email.com"
        />
        <FormField
          label="Kata sandi" name="password" type="password" value={values.password} onChange={handleChange}
          error={fieldErrors.password} autoComplete="new-password" placeholder={`Minimal ${PASSWORD_MIN_LENGTH} karakter`}
        />
        <FormField
          label="Konfirmasi kata sandi" name="confirm" type="password" value={values.confirm}
          onChange={handleChange} error={fieldErrors.confirm} autoComplete="new-password"
          placeholder="Ulangi kata sandi"
        />
        <AuthFormFooter submitting={submitting} submitLabel={<>Daftar Sekarang <Icon name="arrow" /></>} />
      </form>
      <p className="auth-switch">
        Sudah punya akun? <Link to={ROUTES.LOGIN}>Masuk di sini</Link>
      </p>
    </>
  )
}
