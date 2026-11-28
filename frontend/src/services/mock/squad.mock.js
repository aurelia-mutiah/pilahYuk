import { createApiError } from '../api'
import { getSessionAccount } from './auth.mock'
import { MOCK_MARKER, SEED_SQUAD_ID, getMockScenario, simulateLatencyAndFailures } from './scenario'

const squads = new Map([[SEED_SQUAD_ID, {
  squadId: SEED_SQUAD_ID,
  name: 'Kos Melati',
  inviteCode: 'MELATI42',
  members: [
    { userId: `${MOCK_MARKER}-1`, name: 'Rina' },
    { userId: `${MOCK_MARKER}-member-2`, name: 'Andi Pratama' },
    { userId: `${MOCK_MARKER}-member-3`, name: 'Siti Rahma' },
  ],
  score: { weekly: 24, monthly: 88, allTime: 210 },
}]])

function assertNotInSquad(scenario, account) {
  if (account.squadId || scenario === 'already-in-squad') {
    throw createApiError('Kamu sudah tergabung di sebuah Squad', 409, 'ALREADY_IN_SQUAD')
  }
}

export async function createSquad(name) {
  const scenario = getMockScenario()
  await simulateLatencyAndFailures(scenario)
  const account = getSessionAccount()
  assertNotInSquad(scenario, account)

  const sequence = squads.size + 1
  const squad = {
    squadId: `${MOCK_MARKER}-squad-${sequence}`,
    name,
    inviteCode: `PILAH${sequence}`,
    members: [{ userId: account.id, name: account.name }],
    score: { weekly: 0, monthly: 0, allTime: 0 },
  }
  squads.set(squad.squadId, squad)
  account.squadId = squad.squadId
  return { squadId: squad.squadId, name: squad.name, inviteCode: squad.inviteCode }
}

export async function joinSquad(inviteCode) {
  const scenario = getMockScenario()
  await simulateLatencyAndFailures(scenario)
  const account = getSessionAccount()
  assertNotInSquad(scenario, account)

  const code = inviteCode.trim().toUpperCase()
  const squad = [...squads.values()].find((item) => item.inviteCode === code)
  if (!squad || scenario === 'invalid-code') {
    throw createApiError('Kode undangan tidak valid', 404, 'INVALID_INVITE_CODE')
  }
  if (!squad.members.some((member) => member.userId === account.id)) {
    squad.members.push({ userId: account.id, name: account.name })
  }
  account.squadId = squad.squadId
  return { message: 'Berhasil bergabung ke Squad', squadId: squad.squadId }
}

export async function getSquad(squadId) {
  const scenario = getMockScenario()
  await simulateLatencyAndFailures(scenario)
  if (scenario === 'detail-error') throw createApiError('Koneksi bermasalah', 0, 'NETWORK_ERROR')
  const squad = squads.get(squadId)
  if (!squad) throw createApiError('Squad tidak ditemukan', 404, 'NOT_FOUND')
  return structuredClone(squad)
}
