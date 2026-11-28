import { useState } from 'react'
import ErrorBanner from '../../../components/ui/ErrorBanner'
import Loading from '../../../components/ui/Loading'
import useAuth from '../../../hooks/useAuth'
import useRequest from '../../../hooks/useRequest'
import { getLeaderboard } from '../../../services/leaderboard.service'
import { describeLoadError } from '../../../utils/loadErrors'
import '../leaderboard.css'
import { DEFAULT_PERIOD } from '../periods'
import LeaderRow from './LeaderRow'
import PeriodTabs from './PeriodTabs'

export default function LeaderboardContent() {
  const { user } = useAuth()
  const [period, setPeriod] = useState(DEFAULT_PERIOD)
  const [shown, setShown] = useState(null)
  const { loading, data, error, retry } = useRequest(getLeaderboard, period)

  // Keep the previous list on screen while a new period loads.
  if (data && data !== shown) setShown(data)

  const rankings = shown?.rankings
  const refreshing = loading && Boolean(shown)

  return (
    <>
      <PeriodTabs value={period} onChange={setPeriod} />
      {error && <ErrorBanner message={describeLoadError(error)} onRetry={retry} />}
      {!error && !rankings && <Loading label="Memuat peringkat…" />}
      {!error && rankings && (
        <div className="rank-body">
          {rankings.length === 0 && <p className="rank-empty">Belum ada data peringkat</p>}
          {rankings.length > 0 && (
            <ul className={`leaderboard${refreshing ? ' refreshing' : ''}`} aria-busy={refreshing}>
              {rankings.map((ranking) => (
                <LeaderRow key={ranking.squadId} ranking={ranking} mine={Boolean(user.squadId) && ranking.squadId === user.squadId} />
              ))}
            </ul>
          )}
          {refreshing && <span className="rank-spinner" role="status" aria-label="Memuat peringkat" />}
        </div>
      )}
    </>
  )
}
