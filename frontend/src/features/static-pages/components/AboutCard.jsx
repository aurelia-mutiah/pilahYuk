import Icon from '../../../components/icons/Icon'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import IllustrationSlot from '../../../components/ui/IllustrationSlot'
import { ROUTES } from '../../../constants/routes'

export default function AboutCard() {
  return (
    <Card className="about-card">
      <div className="about-art">
        <IllustrationSlot name="auth-art" label="Ilustrasi komunitas PilahYuk" />
      </div>
      <h2>Foto. Kenali. Pilah.</h2>
      <p>
        PilahYuk adalah aplikasi web yang mengenali jenis sampah dari foto, lalu memberi panduan cara
        membuangnya. Sampah dikelompokkan menjadi Organik, Anorganik, dan B3.
      </p>
      <p>
        Hasil dari AI bisa keliru. Bila aplikasi kurang yakin, ia akan memberi tahu dan menyarankan foto ulang.
      </p>
      <Button href={ROUTES.HOME}>Mulai Sekarang <Icon name="arrow" /></Button>
    </Card>
  )
}
