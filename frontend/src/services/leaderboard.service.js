import { apiRequest } from './api'

export async function getLeaderboard(period) {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/leaderboard.mock.js')
    return mock.getLeaderboard(period)
  }
  return apiRequest(`/leaderboard?period=${encodeURIComponent(period)}`)
}
