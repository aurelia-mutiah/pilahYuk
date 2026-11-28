import PageHead from '../components/ui/PageHead'
import AboutCard from '../features/static-pages/components/AboutCard'
import '../features/static-pages/static-pages.css'

export default function TentangPage() {
  return (
    <>
      <PageHead
        pill="Tentang PilahYuk"
        title="Langkah Kecil, Dampak Besar"
        description="PilahYuk membantu pengguna mengenali jenis sampah dan belajar membuangnya dengan lebih tepat."
      />
      <AboutCard />
    </>
  )
}
