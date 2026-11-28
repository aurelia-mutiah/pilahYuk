import Icon from '../../../components/icons/Icon'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import { ROUTES } from '../../../constants/routes'

export default function EducationGuideCard() {
  return (
    <Card className="education-guide">
      <h3>Panduan singkat sebelum membuang sampah</h3>
      <p>
        Kenali material, pisahkan berdasarkan kategori, bersihkan sampah daur ulang bila memungkinkan,
        dan pisahkan limbah berbahaya untuk penanganan khusus.
      </p>
      <Button href={ROUTES.HOME}>Mulai Deteksi <Icon name="arrow" /></Button>
    </Card>
  )
}
