import PageHead from '../components/ui/PageHead'
import LeaderboardContent from '../features/leaderboard/components/LeaderboardContent'
import RankArt from '../features/leaderboard/components/RankArt'

export default function LeaderboardPage() {
  return (
    <section>
      <PageHead
        pill="Peringkat Squad"
        title="Squad Terbaik untuk Bumi yang Lebih Bersih"
        description="Lihat peringkat Squad berdasarkan kontribusi memilah sampah."
        action={<RankArt />}
      />
      <LeaderboardContent />
    </section>
  )
}
