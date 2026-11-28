import Icon from '../../../components/icons/Icon'
import Card from '../../../components/ui/Card'
import { CATEGORIES } from '../../../utils/labels'

function Metric({ icon, label, value }) {
  return (
    <Card className="metric">
      <div className="round-icon"><Icon name={icon} /></div>
      <strong>{value}</strong>
      <p>{label}</p>
    </Card>
  )
}

export default function MetricGrid({ totalByCategory = {} }) {
  const total = Object.values(totalByCategory).reduce((sum, count) => sum + count, 0)

  return (
    <div className="stats-grid">
      <Metric icon="stats" label="Total Deteksi" value={total} />
      {Object.entries(CATEGORIES).map(([category, { label, icon }]) => (
        <Metric key={category} icon={icon} label={label} value={totalByCategory[category] ?? 0} />
      ))}
    </div>
  )
}
