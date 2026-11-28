import { UNSUPPORTED_IMAGE } from '../../utils/image'

const AI_STATUS_CODES = ['AI_WARMING_UP', 'AI_UNAVAILABLE']

const MESSAGES = {
  [UNSUPPORTED_IMAGE]: 'Format foto tidak didukung, coba foto ulang atau pilih JPG/PNG.',
  AI_WARMING_UP: 'Layanan pengenalan sampah sedang disiapkan (bisa sampai ±1 menit setelah lama tidak dipakai). Coba lagi sebentar lagi.',
  AI_UNAVAILABLE: 'Layanan sedang tidak tersedia. Coba lagi nanti; fitur lain tetap bisa dipakai.',
  PHOTO_TOO_LARGE: 'Ukuran foto terlalu besar. Coba foto ulang.',
  PHOTO_REQUIRED: 'Pilih foto JPG, PNG, atau WebP.',
  UNSUPPORTED_PHOTO_TYPE: 'Pilih foto JPG, PNG, atau WebP.',
  DETECTION_FAILED: 'Foto tidak dapat diproses, coba foto ulang.',
  AI_BAD_RESPONSE: 'Hasil pengenalan tidak valid, coba foto ulang.',
  NETWORK_ERROR: 'Koneksi bermasalah, periksa internet lalu coba lagi.',
  TIMEOUT: 'Koneksi bermasalah, periksa internet lalu coba lagi.',
}

const RETRYABLE_CODES = [...AI_STATUS_CODES, 'NETWORK_ERROR', 'TIMEOUT']
const FALLBACK_MESSAGE = 'Terjadi kesalahan. Coba lagi.'

export function describeDetectionError(error) {
  const code = error?.code
  return {
    message: MESSAGES[code] ?? FALLBACK_MESSAGE,
    isAiStatus: AI_STATUS_CODES.includes(code),
    canRetry: !code || RETRYABLE_CODES.includes(code),
  }
}
