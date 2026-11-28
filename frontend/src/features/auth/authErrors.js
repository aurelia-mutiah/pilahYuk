const GENERIC_MESSAGE = 'Terjadi kendala. Periksa koneksi internet lalu coba lagi.'

export function mapAuthError(error) {
  switch (error.code) {
    case 'EMAIL_TAKEN':
      return { fieldErrors: { email: 'Email sudah terdaftar' }, formError: '' }
    case 'INVALID_CREDENTIALS':
      return { fieldErrors: {}, formError: 'Email atau password salah' }
    default:
      return { fieldErrors: {}, formError: error.status === 400 ? error.message : GENERIC_MESSAGE }
  }
}
