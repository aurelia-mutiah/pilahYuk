const { AppError } = require('./AppError');

// Satu-satunya tempat pemetaan label model AI -> taksonomi PRD §7.2.
// "Recylable" (salah eja) ditulis persis seperti keluaran model; jangan diperbaiki.
// Label model tidak pernah dikirim ke klien.
const LABEL_MAP = Object.freeze({
  Recylable: Object.freeze({
    category: 'Anorganik',
    subCategories: Object.freeze(['Tekstil', 'Kertas_Karton', 'Plastik_Kemasan']),
  }),
  Organik: Object.freeze({
    category: 'Organik',
    subCategories: Object.freeze(['Limbah_Biologis', 'Sisa_Makanan']),
  }),
  B3: Object.freeze({
    category: 'B3',
    subCategories: Object.freeze(['Baterai', 'Medis_Farmasi', 'Aerosol_Elektronik']),
  }),
});

const CATEGORIES = Object.freeze(Object.values(LABEL_MAP).map((e) => e.category));
const SUB_CATEGORIES = Object.freeze(Object.values(LABEL_MAP).flatMap((e) => e.subCategories));
const SUB_CATEGORIES_BY_CATEGORY = Object.freeze(
  Object.fromEntries(Object.values(LABEL_MAP).map((e) => [e.category, e.subCategories])),
);

const badResponse = () =>
  new AppError(502, 'AI_BAD_RESPONSE', 'Hasil pengenalan tidak valid, coba lagi');

const mapAiLabels = (mainLabel, subLabel) => {
  if (typeof mainLabel !== 'string' || !Object.hasOwn(LABEL_MAP, mainLabel)) {
    throw badResponse();
  }
  const entry = LABEL_MAP[mainLabel];

  if (subLabel === undefined || subLabel === null || subLabel === '') {
    return { category: entry.category, subCategory: null };
  }
  if (typeof subLabel !== 'string' || !entry.subCategories.includes(subLabel)) {
    throw badResponse();
  }
  return { category: entry.category, subCategory: subLabel };
};

module.exports = {
  LABEL_MAP,
  CATEGORIES,
  SUB_CATEGORIES,
  SUB_CATEGORIES_BY_CATEGORY,
  mapAiLabels,
};
