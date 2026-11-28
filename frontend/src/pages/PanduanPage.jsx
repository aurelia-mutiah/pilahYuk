import PageHead from '../components/ui/PageHead'
import GuideCard from '../features/static-pages/components/GuideCard'
import { GUIDE_CATEGORIES } from '../features/static-pages/data/guide.data'
import '../features/static-pages/static-pages.css'

export default function PanduanPage() {
  return (
    <>
      <PageHead
        pill="Langkah Praktis"
        title="Panduan Pembuangan"
        description="Ikuti instruksi sederhana untuk setiap kategori sampah."
      />
      <div className="guide-grid">
        {GUIDE_CATEGORIES.map((item) => <GuideCard key={item.category} {...item} />)}
      </div>
    </>
  )
}
