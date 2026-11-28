export const NAME_MIN_LENGTH = 2
export const PASSWORD_MIN_LENGTH = 8
export const SQUAD_NAME_MIN_LENGTH = 3
export const SQUAD_NAME_MAX_LENGTH = 40

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateEmail(email) {
  if (!email) return 'Email wajib diisi'
  if (!EMAIL_PATTERN.test(email)) return 'Format email tidak valid'
  return ''
}

function withoutEmpty(errors) {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message))
}

export function validateLogin({ email, password }) {
  return withoutEmpty({
    email: validateEmail(email),
    password: password ? '' : 'Kata sandi wajib diisi',
  })
}

export function validateRegister({ name, email, password, confirm }) {
  return withoutEmpty({
    name: name.length >= NAME_MIN_LENGTH ? '' : `Nama minimal ${NAME_MIN_LENGTH} karakter`,
    email: validateEmail(email),
    password: password.length >= PASSWORD_MIN_LENGTH ? '' : `Kata sandi minimal ${PASSWORD_MIN_LENGTH} karakter`,
    confirm: confirm === password ? '' : 'Konfirmasi kata sandi tidak sama',
  })
}

export function validateSquadName(name) {
  const inRange = name.length >= SQUAD_NAME_MIN_LENGTH && name.length <= SQUAD_NAME_MAX_LENGTH
  return inRange ? '' : `Nama Squad ${SQUAD_NAME_MIN_LENGTH}–${SQUAD_NAME_MAX_LENGTH} karakter`
}

export function validateInviteCode(code) {
  return code ? '' : 'Kode undangan wajib diisi'
}
