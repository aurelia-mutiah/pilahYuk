import { useEffect, useState } from 'react'

export default function useRequest(request, param) {
  const [attempt, setAttempt] = useState(0)
  const [outcome, setOutcome] = useState({ id: null })
  const id = `${param}:${attempt}`

  useEffect(() => {
    let ignore = false
    request(param).then(
      (data) => { if (!ignore) setOutcome({ id, data }) },
      (error) => {
        // 401 ditangani terpusat (sesi dikosongkan, ProtectedRoute mengarahkan ke /login).
        if (!ignore && error.code !== 'UNAUTHORIZED') setOutcome({ id, error })
      },
    )
    return () => { ignore = true }
  }, [request, param, id])

  const settled = outcome.id === id
  return {
    loading: !settled,
    data: settled ? outcome.data : undefined,
    error: settled ? outcome.error : undefined,
    retry: () => setAttempt((count) => count + 1),
  }
}
