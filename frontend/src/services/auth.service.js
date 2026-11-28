import { apiRequest } from './api'

export async function register({ name, email, password }) {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/auth.mock.js')
    return mock.register({ name, email, password })
  }
  return apiRequest('/auth/register', { method: 'POST', body: { name, email, password } })
}

export async function login({ email, password }) {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/auth.mock.js')
    return mock.login({ email, password })
  }
  return apiRequest('/auth/login', { method: 'POST', body: { email, password } })
}

// 401 di sini berarti "belum login", bukan sesi berakhir, jadi tidak memicu handler terpusat.
export async function getMe() {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/auth.mock.js')
    return mock.getMe()
  }
  return apiRequest('/auth/me', { notifyUnauthorized: false })
}

export async function logout() {
  if (import.meta.env.REACT_APP_USE_MOCK === 'true') {
    const mock = await import('./mock/auth.mock.js')
    return mock.logout()
  }
  return apiRequest('/auth/logout', { method: 'POST' })
}
