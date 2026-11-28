const CONNECTION_CODES = ['NETWORK_ERROR', 'TIMEOUT']

export function describeLoadError(error) {
  if (CONNECTION_CODES.includes(error?.code)) return 'Koneksi bermasalah, periksa internet lalu coba lagi.'
  return 'Data belum bisa dimuat. Coba lagi.'
}
