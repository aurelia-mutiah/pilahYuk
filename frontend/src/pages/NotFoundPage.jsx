import Button from '../components/ui/Button'
import { ROUTES } from '../constants/routes'

export default function NotFoundPage() {
  return (
    <section>
      <h1>Halaman tidak ditemukan</h1>
      <p>Alamat yang kamu buka tidak tersedia.</p>
      <Button href={ROUTES.LANDING}>Kembali ke Beranda</Button>
    </section>
  )
}
