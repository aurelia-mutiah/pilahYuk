import { apiRequest } from './api'

export const HISTORY_PAGE_SIZE = 20

export async function getHistory(page) {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/history.mock.js')
    return mock.getHistory(page, HISTORY_PAGE_SIZE)
  }
  return apiRequest(`/users/me/history?page=${page}&limit=${HISTORY_PAGE_SIZE}`)
}
