import PageHead from '../components/ui/PageHead'
import CategorySection from '../features/landing/components/CategorySection'
import QuickTipsSection from '../features/landing/components/QuickTipsSection'
import EducationGuideCard from '../features/static-pages/components/EducationGuideCard'
import '../features/landing/landing.css'
import '../features/static-pages/static-pages.css'

export default function EdukasiPage() {
  return (
    <>
      <PageHead
        pill="Belajar Memilah"
        title="Edukasi Sampah"
        description="Kenali jenis sampah dan dampak baik dari kebiasaan memilah."
      />
      <CategorySection />
      <QuickTipsSection />
      <EducationGuideCard />
    </>
  )
}
