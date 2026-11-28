import { apiRequest } from './api'

export async function getStats() {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/stats.mock.js')
    return mock.getStats()
  }
  return apiRequest('/users/me/stats')
}
