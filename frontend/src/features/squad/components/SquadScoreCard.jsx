import Card from '../../../components/ui/Card'
import IllustrationSlot from '../../../components/ui/IllustrationSlot'

const SCORE_PERIODS = [
  { key: 'weekly', label: 'Mingguan' },
  { key: 'monthly', label: 'Bulanan' },
  { key: 'allTime', label: 'Sepanjang waktu' },
]

export default function SquadScoreCard({ score }) {
  return (
    <Card>
      <div className="score-head">
        <h3>Statistik Squad</h3>
        <div className="squad-art">
          <IllustrationSlot name="auth-art" label="" />
        </div>
      </div>
      <div className="score-grid">
        {SCORE_PERIODS.map(({ key, label }) => (
          <div key={key} className="metric">
            <strong>{score[key]}</strong>
            <p>{label}</p>
          </div>
        ))}
      </div>
    </Card>
  )
}
