import Icon from '../components/icons/Icon'
import Button from '../components/ui/Button'
import PageHead from '../components/ui/PageHead'
import { ROUTES } from '../constants/routes'
import HistoryContent from '../features/history/components/HistoryContent'

export default function HistoryPage() {
  return (
    <section>
      <PageHead
        pill="Riwayat"
        title="Riwayat Deteksi"
        description="Lihat semua hasil deteksi sampahmu di sini."
        action={<Button variant="light" href={ROUTES.DASHBOARD}>Lihat Statistik <Icon name="arrow" /></Button>}
      />
      <HistoryContent />
    </section>
  )
}
