import AuthLayout from '../features/auth/components/AuthLayout'
import LoginForm from '../features/auth/components/LoginForm'

export default function LoginPage() {
  return (
    <AuthLayout
      artTitle="Selamat Datang Kembali!"
      artText="Lanjutkan perjalanan bersama PilahYuk untuk bumi yang lebih bersih."
      title="Masuk ke PilahYuk"
      description="Gunakan akunmu untuk mengakses semua fitur deteksi, panduan dan edukasi."
    >
      <LoginForm />
    </AuthLayout>
  )
}
