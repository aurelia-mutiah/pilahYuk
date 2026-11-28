import { createApiError, reportUnauthorized } from '../api'

export const MOCK_MARKER = '__pilahyuk_mock__'
const MOCK_DELAY_MS = 500

function readScenarioFromUrl() {
  return new URLSearchParams(window.location.search).get('mock')
}

// Dibaca saat modul dimuat bersama auth.mock (pemuatan halaman awal), karena redirect ke /login membuang query.
let activeScenario = readScenarioFromUrl()

export function getMockScenario() {
  activeScenario = readScenarioFromUrl() ?? activeScenario
  return activeScenario
}

export async function simulateLatencyAndFailures(scenario) {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS))
  if (scenario === 'network') throw createApiError('Koneksi bermasalah', 0, 'NETWORK_ERROR')
  if (scenario === 'error') throw createApiError('Request gagal (500)', 500, undefined)
  if (scenario === 'expired') {
    reportUnauthorized()
    throw createApiError('Sesi tidak valid, silakan login', 401, 'UNAUTHORIZED')
  }
}
