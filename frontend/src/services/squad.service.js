import { apiRequest } from './api'

export async function createSquad(name) {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/squad.mock.js')
    return mock.createSquad(name)
  }
  return apiRequest('/squads', { method: 'POST', body: { name } })
}

export async function joinSquad(inviteCode) {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/squad.mock.js')
    return mock.joinSquad(inviteCode)
  }
  return apiRequest('/squads/join', { method: 'POST', body: { inviteCode } })
}

export async function getSquad(squadId) {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/squad.mock.js')
    return mock.getSquad(squadId)
  }
  return apiRequest(`/squads/${encodeURIComponent(squadId)}`)
}
