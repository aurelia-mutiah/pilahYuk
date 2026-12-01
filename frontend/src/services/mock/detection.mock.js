import { createApiError, reportUnauthorized } from '../api'

const MOCK_MARKER = '__pilahyuk_mock__'
const MOCK_DELAY_MS = 900

const PLASTIC = {
  category: 'Anorganik',
  confidence: 0.93,
  isLowConfidence: false,
  subCategory: 'Plastik_Kemasan',
  subConfidence: 0.88,
  isSubLowConfidence: false,
  guidance: {
    title: 'Plastik Kemasan',
    instructions: 'Kosongkan dan bilas hingga bersih.\nKempiskan bila memungkinkan.\nMasukkan ke tempat sampah anorganik atau drop box daur ulang.',
    isHazardWarning: false,
  },
}

const FOOD = {
  category: 'Organik',
  confidence: 0.91,
  isLowConfidence: false,
  subCategory: 'Sisa_Makanan',
  subConfidence: 0.84,
  isSubLowConfidence: false,
  guidance: {
    title: 'Sisa Makanan',
    instructions: 'Pisahkan dari plastik dan kemasan lain.\nMasukkan ke wadah sampah organik.\nOlah menjadi kompos bila memungkinkan.',
    isHazardWarning: false,
  },
}

const LOW_CONFIDENCE = {
  category: 'Anorganik',
  confidence: 0.48,
  isLowConfidence: true,
  subCategory: 'Kertas_Karton',
  subConfidence: 0.41,
  isSubLowConfidence: true,
  guidance: {
    title: 'Anorganik',
    instructions: 'Bilas hingga bersih dari sisa makanan atau minuman.\nMasukkan ke tempat sampah anorganik.',
    isHazardWarning: false,
  },
}

const SUB_LOW_CONFIDENCE = {
  category: 'Anorganik',
  confidence: 0.86,
  isLowConfidence: false,
  subCategory: 'Tekstil',
  subConfidence: 0.52,
  isSubLowConfidence: true,
  guidance: LOW_CONFIDENCE.guidance,
}

const HAZARD = {
  category: 'B3',
  confidence: 0.92,
  isLowConfidence: false,
  subCategory: 'Baterai',
  subConfidence: 0.9,
  isSubLowConfidence: false,
  guidance: {
    title: 'Baterai',
    instructions: 'Simpan di wadah tertutup, aman, dan kering.\nJangan campur dengan sampah rumah tangga.\nBawa ke fasilitas pengumpulan limbah B3 terdekat.',
    isHazardWarning: true,
  },
}

const SCENARIOS = [
  { result: PLASTIC },
  { result: LOW_CONFIDENCE },
  { result: SUB_LOW_CONFIDENCE },
  { result: HAZARD },
  { error: () => createApiError('Foto tidak dapat diproses, coba foto ulang', 422, 'DETECTION_FAILED') },
  { error: () => createApiError('Layanan pengenalan sampah sedang disiapkan, coba lagi sebentar lagi', 503, 'AI_WARMING_UP') },
  { result: FOOD },
  {
    error: () => {
      reportUnauthorized()
      return createApiError('Sesi tidak valid, silakan login', 401, 'UNAUTHORIZED')
    },
  },
]

let callCount = 0

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function detectWaste(photo) {
  const scenario = SCENARIOS[callCount % SCENARIOS.length]
  callCount += 1
  await wait(MOCK_DELAY_MS)
  if (scenario.error) throw scenario.error()
  return {
    ...scenario.result,
    detectionId: `${MOCK_MARKER}-${callCount}`,
    photoUrl: URL.createObjectURL(photo),
    createdAt: new Date().toISOString(),
  }
}
