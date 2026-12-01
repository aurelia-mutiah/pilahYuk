import { createApiError } from '../api'
import { SEED_SQUAD_ID, getMockScenario, simulateLatencyAndFailures } from './scenario'

const RANKINGS = {
  weekly: [
    { squadId: SEED_SQUAD_ID, squadName: 'Kos Melati', score: 24 },
    { squadId: 'mock-rt05', squadName: 'RT 05', score: 19 },
    { squadId: 'mock-hijau', squadName: 'Kelas Hijau', score: 15 },
    { squadId: 'mock-bumi', squadName: 'Sahabat Bumi', score: 9 },
  ],
  monthly: [
    { squadId: 'mock-rt05', squadName: 'RT 05', score: 96 },
    { squadId: 'mock-hijau', squadName: 'Kelas Hijau', score: 91 },
    { squadId: SEED_SQUAD_ID, squadName: 'Kos Melati', score: 88 },
    { squadId: 'mock-bumi', squadName: 'Sahabat Bumi', score: 40 },
    { squadId: 'mock-eco', squadName: 'Eco Warriors', score: 12 },
  ],
  allTime: [
    { squadId: 'mock-hijau', squadName: 'Kelas Hijau', score: 1250 },
    { squadId: 'mock-eco', squadName: 'Eco Warriors', score: 980 },
    { squadId: 'mock-rt05', squadName: 'RT 05', score: 640 },
    { squadId: 'mock-bumi', squadName: 'Sahabat Bumi', score: 305 },
    { squadId: SEED_SQUAD_ID, squadName: 'Kos Melati', score: 210 },
    { squadId: 'mock-lorong', squadName: 'Lorong Asri', score: 87 },
  ],
}

export async function getLeaderboard(period) {
  const scenario = getMockScenario()
  await simulateLatencyAndFailures(scenario)
  if (!Object.hasOwn(RANKINGS, period)) {
    throw createApiError('Periode tidak valid', 400, undefined)
  }
  const list = scenario === 'empty' ? [] : RANKINGS[period]
  return { period, rankings: list.map((item, index) => ({ rank: index + 1, ...item })) }
}
