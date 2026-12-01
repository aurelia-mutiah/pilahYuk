import PageHead from '../components/ui/PageHead'
import StatsContent from '../features/stats/components/StatsContent'

export default function DashboardPage() {
  return (
    <section>
      <PageHead
        pill="Statistik & Dampak Lingkungan"
        title="Statistik Deteksi"
        description="Lihat kontribusimu untuk lingkungan yang lebih bersih."
      />
      <StatsContent />
    </section>
  )
}
