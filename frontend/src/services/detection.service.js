import { apiRequest } from './api'

const DETECTION_TIMEOUT_MS = 70000

export async function detectWaste(photo, { signal } = {}) {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/detection.mock.js')
    return mock.detectWaste(photo)
  }
  const body = new FormData()
  body.append('photo', photo)
  return apiRequest('/detections', { method: 'POST', body, isFormData: true, timeoutMs: DETECTION_TIMEOUT_MS, signal })
}
