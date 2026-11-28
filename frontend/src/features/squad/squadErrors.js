const MESSAGES = {
  ALREADY_IN_SQUAD: 'Kamu sudah tergabung di sebuah Squad.',
  INVALID_INVITE_CODE: 'Kode undangan tidak valid. Periksa lagi kodenya.',
  NETWORK_ERROR: 'Koneksi bermasalah, periksa internet lalu coba lagi.',
  TIMEOUT: 'Koneksi bermasalah, periksa internet lalu coba lagi.',
}

const FALLBACK_MESSAGE = 'Terjadi kesalahan. Coba lagi.'

export function describeSquadError(error) {
  return MESSAGES[error?.code] ?? FALLBACK_MESSAGE
}
