import Icon from '../../../components/icons/Icon'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import IllustrationSlot from '../../../components/ui/IllustrationSlot'
import { ROUTES } from '../../../constants/routes'
import { formatKilograms } from '../../../utils/format'

export default function ImpactCard({ impact }) {
  return (
    <Card className="impact-card">
      <h3>Dampak Lingkungan</h3>
      <div className="impact-art">
        <IllustrationSlot name="compost" label="Ilustrasi pengolahan sampah organik" />
      </div>
      <div className="round-icon dark"><Icon name="leaf" /></div>
      <h2 className="impact-value">{formatKilograms(impact.estimatedRecyclableKg)}</h2>
      <p>Estimasi berat sampah anorganik yang berpotensi didaur ulang.</p>
      <div className="impact-notice">Catatan: {impact.disclaimer}</div>
      <Button variant="light" href={ROUTES.HISTORY}>Lihat Riwayat <Icon name="arrow" /></Button>
    </Card>
  )
}
