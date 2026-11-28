import { useState } from 'react'
import ErrorBanner from '../../../components/ui/ErrorBanner'
import Loading from '../../../components/ui/Loading'
import useRequest from '../../../hooks/useRequest'
import { getHistory } from '../../../services/history.service'
import { describeLoadError } from '../../../utils/loadErrors'
import '../history.css'
import HistoryCard from './HistoryCard'
import HistoryEmpty from './HistoryEmpty'
import Pagination from './Pagination'

export default function HistoryContent() {
  const [page, setPage] = useState(1)
  const { loading, data, error, retry } = useRequest(getHistory, page)

  if (loading) return <Loading label="Memuat riwayat…" />
  if (error) return <ErrorBanner message={describeLoadError(error)} onRetry={retry} />
  if (data.items.length === 0) return <HistoryEmpty />

  return (
    <>
      <ul className="history-grid">
        {data.items.map((item) => <HistoryCard key={item.detectionId} item={item} />)}
      </ul>
      <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
    </>
  )
}
