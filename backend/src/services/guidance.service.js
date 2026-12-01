const guidanceRepository = require('../repositories/guidance.repository');
const { AppError } = require('../utils/AppError');
const { CATEGORIES, SUB_CATEGORIES_BY_CATEGORY } = require('../utils/labelMap');

const internalError = () => new AppError(500, 'INTERNAL_ERROR', 'Terjadi kesalahan pada server');

// Panduan sub-label dipakai hanya bila sub-label ada dan yakin; selain itu (atau bila
// barisnya tidak ada) jatuh ke panduan kategori.
const getGuidance = async ({ category, subCategory, isSubLowConfidence }) => {
  if (!CATEGORIES.includes(category)) throw internalError();

  const subAllowed = Boolean(subCategory) && !isSubLowConfidence;
  if (subAllowed && SUB_CATEGORIES_BY_CATEGORY[category].includes(subCategory)) {
    const subGuidance = await guidanceRepository.findByCategoryAndSub(category, subCategory);
    if (subGuidance) return subGuidance;
  }

  const categoryGuidance = await guidanceRepository.findByCategoryAndSub(category, null);
  if (!categoryGuidance) {
    // Seed belum dijalankan; jangan bocorkan detail ke klien.
    console.error('Panduan kategori tidak ditemukan; jalankan npm run db:seed');
    throw internalError();
  }
  return categoryGuidance;
};

module.exports = { getGuidance };
