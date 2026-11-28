import { createApiError } from '../api'
import { SEED_SQUAD_ID, SEEDED_SQUAD_SCENARIOS, getMockScenario } from './scenario'

const MOCK_MARKER = '__pilahyuk_mock__'
const NETWORK_FAILURE_EMAIL = 'jaringan@example.com'
const SERVER_FAILURE_EMAIL = 'galat@example.com'

const accounts = [
  { id: `${MOCK_MARKER}-1`, name: 'Rina', email: 'rina@example.com', password: 'rahasia123', squadId: null },
]
let sessionAccount = null

function toPublicUser({ id, name, email, squadId }) {
  return { id, name, email, squadId }
}

function simulateFailures(email) {
  if (email === NETWORK_FAILURE_EMAIL) throw createApiError('Koneksi bermasalah', 0, 'NETWORK_ERROR')
  if (email === SERVER_FAILURE_EMAIL) throw createApiError('Request gagal (500)', 500, undefined)
}

export async function register({ name, email, password }) {
  simulateFailures(email)
  if (accounts.some((account) => account.email === email)) {
    throw createApiError('Email sudah terdaftar', 409, 'EMAIL_TAKEN')
  }
  accounts.push({ id: `${MOCK_MARKER}-${accounts.length + 1}`, name, email, password, squadId: null })
  return { message: 'Registrasi berhasil' }
}

export async function login({ email, password }) {
  simulateFailures(email)
  const account = accounts.find((item) => item.email === email && item.password === password)
  if (!account) throw createApiError('Email atau password salah', 401, 'INVALID_CREDENTIALS')
  if (SEEDED_SQUAD_SCENARIOS.includes(getMockScenario())) account.squadId = SEED_SQUAD_ID
  sessionAccount = account
  return { user: toPublicUser(account) }
}

export function getSessionAccount() {
  if (!sessionAccount) throw createApiError('Sesi tidak valid, silakan login', 401, 'UNAUTHORIZED')
  return sessionAccount
}

export async function getMe() {
  return { user: toPublicUser(getSessionAccount()) }
}

export async function logout() {
  sessionAccount = null
  return { message: 'Logout berhasil' }
}
