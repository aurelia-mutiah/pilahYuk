export const CATEGORIES = {
  Organik: { label: 'Organik', tone: 'organic', icon: 'leaf' },
  Anorganik: { label: 'Anorganik', tone: 'inorganic', icon: 'recycle' },
  B3: { label: 'B3', tone: 'b3', icon: 'alert' },
}

export const SUB_CATEGORIES = {
  Anorganik_Lainnya: { label: 'Anorganik Lainnya', category: 'Anorganik' },
  Kaca_Logam: { label: 'Kaca & Logam', category: 'Anorganik' },
  Kertas_Karton: { label: 'Kertas & Karton', category: 'Anorganik' },
  Plastik_Kemasan: { label: 'Plastik Kemasan', category: 'Anorganik' },
  Tekstil: { label: 'Tekstil', category: 'Anorganik' },
  Residu_Organik: { label: 'Residu Organik', category: 'Organik' },
  Sisa_Makanan: { label: 'Sisa Makanan', category: 'Organik' },
  Aerosol: { label: 'Aerosol', category: 'B3' },
  Baterai: { label: 'Baterai', category: 'B3' },
  Elektronik: { label: 'Elektronik', category: 'B3' },
  Medis_Farmasi: { label: 'Medis & Farmasi', category: 'B3' },
  B3_Lainnya: { label: 'B3 Lainnya', category: 'B3' },
}

const toReadable = (value) => String(value ?? '').replaceAll('_', ' ')

export function getCategoryInfo(category) {
  return CATEGORIES[category] ?? { label: toReadable(category), tone: 'unknown', icon: 'recycle' }
}

export function getSubCategoryInfo(subCategory) {
  return SUB_CATEGORIES[subCategory] ?? { label: toReadable(subCategory), category: null }
}
