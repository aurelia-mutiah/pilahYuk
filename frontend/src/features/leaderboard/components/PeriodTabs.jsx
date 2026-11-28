import { LEADERBOARD_PERIODS } from '../periods'

export default function PeriodTabs({ value, onChange }) {
  return (
    <div className="rank-tabs" role="group" aria-label="Periode peringkat">
      {LEADERBOARD_PERIODS.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          className={key === value ? 'active' : ''}
          aria-pressed={key === value}
          onClick={() => onChange(key)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
