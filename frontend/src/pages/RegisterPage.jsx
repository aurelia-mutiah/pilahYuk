import AuthLayout from '../features/auth/components/AuthLayout'
import RegisterForm from '../features/auth/components/RegisterForm'

export default function RegisterPage() {
  return (
    <AuthLayout
      artTitle="Bergabung Bersama"
      artText="Mulai langkah kecil untuk lingkungan yang lebih bersih dan lestari."
      title="Buat Akun PilahYuk"
      description="Daftarkan dirimu untuk mulai menggunakan fitur deteksi dan edukasi sampah."
    >
      <RegisterForm />
    </AuthLayout>
  )
}
