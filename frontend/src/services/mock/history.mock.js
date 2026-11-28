import bottlePhoto from '../../assets/illustrations/bottle.webp'
import hazardPhoto from '../../assets/illustrations/hazard.webp'
import organicPhoto from '../../assets/illustrations/organic.webp'
import { MOCK_MARKER, getMockScenario, simulateLatencyAndFailures } from './scenario'

const ITEM_COUNT = 27
const SINGLE_PAGE_ITEM_COUNT = 3
const BROKEN_PHOTO_EVERY = 6
const BROKEN_PHOTO_URL = `/api/detections/${MOCK_MARKER}-missing/photo`
const INTERVAL_MS = 3 * 60 * 60 * 1000

const TEMPLATES = [
  { category: 'Anorganik', confidence: 0.93, isLowConfidence: false, subCategory: 'Plastik_Kemasan', subConfidence: 0.88, isSubLowConfidence: false, photoUrl: bottlePhoto },
  { category: 'Organik', confidence: 0.91, isLowConfidence: false, subCategory: 'Sisa_Makanan', subConfidence: 0.84, isSubLowConfidence: false, photoUrl: organicPhoto },
  { category: 'B3', confidence: 0.92, isLowConfidence: false, subCategory: 'Baterai', subConfidence: 0.9, isSubLowConfidence: false, photoUrl: hazardPhoto },
  { category: 'Anorganik', confidence: 0.86, isLowConfidence: false, subCategory: 'Tekstil', subConfidence: 0.52, isSubLowConfidence: true, photoUrl: bottlePhoto },
  { category: 'Anorganik', confidence: 0.48, isLowConfidence: true, subCategory: 'Kertas_Karton', subConfidence: 0.41, isSubLowConfidence: true, photoUrl: bottlePhoto },
]

function buildItems(count) {
  const now = Date.now()
  return Array.from({ length: count }, (_, index) => ({
    ...TEMPLATES[index % TEMPLATES.length],
    detectionId: `${MOCK_MARKER}-${index + 1}`,
    ...((index + 1) % BROKEN_PHOTO_EVERY === 0 && { photoUrl: BROKEN_PHOTO_URL }),
    createdAt: new Date(now - index * INTERVAL_MS).toISOString(),
  }))
}

const ITEM_COUNT_BY_SCENARIO = { empty: 0, single: SINGLE_PAGE_ITEM_COUNT }

export async function getHistory(page, limit) {
  const scenario = getMockScenario()
  await simulateLatencyAndFailures(scenario)
  const items = buildItems(ITEM_COUNT_BY_SCENARIO[scenario] ?? ITEM_COUNT)
  const start = (page - 1) * limit
  return {
    items: items.slice(start, start + limit),
    page,
    totalPages: Math.max(1, Math.ceil(items.length / limit)),
  }
}
