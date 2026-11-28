import { API_DOMAIN } from '../config/env'

const DEFAULT_TIMEOUT_MS = 20000

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

export function reportUnauthorized() {
  unauthorizedHandler?.()
}

export function createApiError(message, status, code) {
  const error = new Error(message)
  error.status = status
  error.code = code
  return error
}

export async function apiRequest(
  path,
  { method = 'GET', body, isFormData = false, timeoutMs = DEFAULT_TIMEOUT_MS, notifyUnauthorized = true } = {},
) {
  const headers = {}
  // FormData: biarkan browser mengisi Content-Type beserta boundary-nya.
  if (body && !isFormData) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(`${API_DOMAIN}/api${path}`, {
      method,
      headers,
      credentials: 'include',
      signal: AbortSignal.timeout(timeoutMs),
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    })
  } catch (cause) {
    const timedOut = cause?.name === 'TimeoutError'
    throw createApiError(
      timedOut ? 'Permintaan terlalu lama' : 'Koneksi bermasalah',
      0,
      timedOut ? 'TIMEOUT' : 'NETWORK_ERROR',
    )
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    const error = createApiError(errBody.message || `Request gagal (${res.status})`, res.status, errBody.code)
    if (notifyUnauthorized && error.code === 'UNAUTHORIZED') reportUnauthorized()
    throw error
  }
  return res.json()
}
