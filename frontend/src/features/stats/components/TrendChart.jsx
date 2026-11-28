import Card from '../../../components/ui/Card'
import { formatPeriod } from '../../../utils/period'

const MIN_BAR_PERCENT = 12
const MAX_BAR_PERCENT = 85

function barHeight(total, max) {
  if (total <= 0) return 0
  return Math.max(MIN_BAR_PERCENT, (total / max) * MAX_BAR_PERCENT)
}

export default function TrendChart({ trend = [] }) {
  const max = Math.max(...trend.map(({ total }) => total), 0)

  return (
    <Card>
      <h3>Tren Deteksi Sampah</h3>
      <p>Aktivitas per pekan</p>
      {trend.length === 0 ? (
        <p>Belum ada aktivitas.</p>
      ) : (
        <div className="bar-chart">
          {trend.map(({ period, total }) => (
            <div className="bar-col" key={period}>
              <span className="bar" style={{ height: `${barHeight(total, max)}%` }}>
                <span className="bar-value">{total}</span>
              </span>
              <small>{formatPeriod(period)}</small>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
