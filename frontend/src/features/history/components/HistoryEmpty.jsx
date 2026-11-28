import Icon from '../../../components/icons/Icon'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import IllustrationSlot from '../../../components/ui/IllustrationSlot'
import { ROUTES } from '../../../constants/routes'

export default function HistoryEmpty() {
  return (
    <Card className="empty-state">
      <div className="empty-art">
        <IllustrationSlot name="history-art" label="Ilustrasi riwayat kosong" />
      </div>
      <h2>Belum ada riwayat deteksi</h2>
      <p>Yuk, deteksi sampah pertamamu! Setiap deteksi membantumu belajar memilah dengan benar.</p>
      <Button href={ROUTES.HOME}>Mulai Deteksi <Icon name="arrow" /></Button>
    </Card>
  )
}
