import { apiRequest } from './api'

// Contoh pola mock, akan dipakai B2.
// Flag dibaca langsung: bila lewat konstanta modul lain, bundler tidak membuang kode mock.
export async function getHealth() {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/health.mock.js')
    return mock.getHealth()
  }
  return apiRequest('/health')
}
