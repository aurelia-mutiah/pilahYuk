import { getMockScenario, simulateLatencyAndFailures } from './scenario'

const DISCLAIMER = 'Estimasi, bukan pengukuran presisi'

const FULL = {
  totalByCategory: { Organik: 12, Anorganik: 30, B3: 4 },
  totalBySubCategory: {
    Plastik_Kemasan: 14, Kertas_Karton: 10, Tekstil: 6,
    Sisa_Makanan: 8, Limbah_Biologis: 4,
    Baterai: 2, Medis_Farmasi: 1, Aerosol_Elektronik: 1,
  },
  trend: [
    { period: '2026-W41', total: 3 },
    { period: '2026-W42', total: 5 },
    { period: '2026-W43', total: 2 },
    { period: '2026-W44', total: 9 },
    { period: '2026-W45', total: 6 },
    { period: '2026-W46', total: 0 },
    { period: '2026-W47', total: 8 },
    { period: '2026-W48', total: 11 },
  ],
  environmentalImpact: { estimatedRecyclableKg: 3.2, disclaimer: DISCLAIMER },
}

const SCENARIOS = {
  'single-category': {
    totalByCategory: { Organik: 7 },
    totalBySubCategory: { Sisa_Makanan: 7 },
    trend: [{ period: '2026-W48', total: 7 }],
    environmentalImpact: { estimatedRecyclableKg: 0, disclaimer: DISCLAIMER },
  },
  'no-sub': { ...FULL, totalBySubCategory: {} },
  empty: {
    totalByCategory: {},
    totalBySubCategory: {},
    trend: [],
    environmentalImpact: { estimatedRecyclableKg: 0, disclaimer: DISCLAIMER },
  },
}

export async function getStats() {
  const scenario = getMockScenario()
  await simulateLatencyAndFailures(scenario)
  return SCENARIOS[scenario] ?? FULL
}
