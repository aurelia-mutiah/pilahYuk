export const CATEGORIES = {
  Organik: { label: 'Organik', tone: 'organic', icon: 'leaf' },
  Anorganik: { label: 'Anorganik', tone: 'inorganic', icon: 'recycle' },
  B3: { label: 'B3', tone: 'b3', icon: 'alert' },
}

export const SUB_CATEGORIES = {
  Tekstil: { label: 'Tekstil', category: 'Anorganik' },
  Kertas_Karton: { label: 'Kertas & Karton', category: 'Anorganik' },
  Plastik_Kemasan: { label: 'Plastik Kemasan', category: 'Anorganik' },
  Limbah_Biologis: { label: 'Limbah Biologis', category: 'Organik' },
  Sisa_Makanan: { label: 'Sisa Makanan', category: 'Organik' },
  Baterai: { label: 'Baterai', category: 'B3' },
  Medis_Farmasi: { label: 'Medis & Farmasi', category: 'B3' },
  Aerosol_Elektronik: { label: 'Aerosol & Elektronik', category: 'B3' },
}

const toReadable = (value) => String(value ?? '').replaceAll('_', ' ')

export function getCategoryInfo(category) {
  return CATEGORIES[category] ?? { label: toReadable(category), tone: 'unknown', icon: 'recycle' }
}

export function getSubCategoryInfo(subCategory) {
  return SUB_CATEGORIES[subCategory] ?? { label: toReadable(subCategory), category: null }
}
