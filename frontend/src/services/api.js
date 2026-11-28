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

function classifyNetworkFailure({ timedOut, cancelled }) {
  if (timedOut) return createApiError('Permintaan terlalu lama', 0, 'TIMEOUT')
  if (cancelled) return createApiError('Permintaan dibatalkan', 0, 'ABORTED')
  return createApiError('Koneksi bermasalah', 0, 'NETWORK_ERROR')
}

export async function apiRequest(
  path,
  { method = 'GET', body, isFormData = false, timeoutMs = DEFAULT_TIMEOUT_MS, notifyUnauthorized = true, signal } = {},
) {
  const headers = {}
  // FormData: biarkan browser mengisi Content-Type beserta boundary-nya.
  if (body && !isFormData) headers['Content-Type'] = 'application/json'

  // AbortSignal.timeout dan AbortSignal.any tidak ada di Safari iOS lama.
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  if (signal?.aborted) controller.abort()
  signal?.addEventListener('abort', () => controller.abort(), { once: true })

  try {
    let res
    try {
      res = await fetch(`${API_DOMAIN}/api${path}`, {
        method,
        headers,
        credentials: 'include',
        signal: controller.signal,
        body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
      })
    } catch {
      throw classifyNetworkFailure({ timedOut, cancelled: Boolean(signal?.aborted) })
    }

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}))
      const error = createApiError(errBody.message || `Request gagal (${res.status})`, res.status, errBody.code)
      if (notifyUnauthorized && error.code === 'UNAUTHORIZED') reportUnauthorized()
      throw error
    }
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}
