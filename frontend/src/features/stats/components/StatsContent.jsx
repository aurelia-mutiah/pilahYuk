import ErrorBanner from '../../../components/ui/ErrorBanner'
import Loading from '../../../components/ui/Loading'
import useRequest from '../../../hooks/useRequest'
import { getStats } from '../../../services/stats.service'
import { describeLoadError } from '../../../utils/loadErrors'
import '../stats.css'
import ImpactCard from './ImpactCard'
import MetricGrid from './MetricGrid'
import SubCategoryBreakdown from './SubCategoryBreakdown'
import TrendChart from './TrendChart'

export default function StatsContent() {
  const { loading, data, error, retry } = useRequest(getStats)

  if (loading) return <Loading label="Memuat statistik…" />
  if (error) return <ErrorBanner message={describeLoadError(error)} onRetry={retry} />

  return (
    <>
      <MetricGrid totalByCategory={data.totalByCategory} />
      <div className="stat-layout">
        <div className="stat-main">
          <TrendChart trend={data.trend} />
          <SubCategoryBreakdown
            totalBySubCategory={data.totalBySubCategory}
            totalByCategory={data.totalByCategory}
          />
        </div>
        <ImpactCard impact={data.environmentalImpact} />
      </div>
    </>
  )
}
