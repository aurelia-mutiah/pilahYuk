const detectionRepository = require('../repositories/detection.repository');
const {
  WEIGHT_KG_BY_SUB_CATEGORY,
  DEFAULT_ANORGANIK,
  DISCLAIMER,
} = require('../utils/impact-estimation.config');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

// Bilangan bulat >= 1 atau null.
const toPositiveInt = (value) => {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) && n >= 1 ? n : null;
};

const getHistory = async (userId, { page, limit } = {}) => {
  const safePage = toPositiveInt(page) ?? DEFAULT_PAGE;
  const safeLimit = Math.min(toPositiveInt(limit) ?? DEFAULT_LIMIT, MAX_LIMIT);
  const offset = (safePage - 1) * safeLimit;

  const [rows, total] = await Promise.all([
    detectionRepository.findHistoryByUser(userId, safeLimit, offset),
    detectionRepository.countByUser(userId),
  ]);

  const items = rows.map((r) => ({
    detectionId: r.id,
    category: r.category,
    confidence: r.confidence,
    isLowConfidence: r.is_low_confidence,
    subCategory: r.sub_category,
    subConfidence: r.sub_confidence,
    isSubLowConfidence: r.is_sub_low_confidence,
    photoUrl: `/api/detections/${r.id}/photo`,
    createdAt: new Date(r.created_at).toISOString(),
  }));

  return {
    items,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
};

const getStats = async (userId) => {
  const [counts, trendRows] = await Promise.all([
    detectionRepository.countsByCategoryAndSub(userId),
    detectionRepository.weeklyTrendByUser(userId, 12),
  ]);

  const totalByCategory = { Organik: 0, Anorganik: 0, B3: 0 };
  const totalBySubCategory = {};
  let recyclableKg = 0;

  counts.forEach((row) => {
    const total = Number(row.total);
    if (Object.prototype.hasOwnProperty.call(totalByCategory, row.category)) {
      totalByCategory[row.category] += total;
    }
    if (row.sub_category) {
      totalBySubCategory[row.sub_category] = (totalBySubCategory[row.sub_category] || 0) + total;
    }
    if (row.category === 'Anorganik') {
      const weight = row.sub_category
        ? WEIGHT_KG_BY_SUB_CATEGORY[row.sub_category] ?? 0
        : DEFAULT_ANORGANIK;
      recyclableKg += total * weight;
    }
  });

  return {
    totalByCategory,
    totalBySubCategory,
    trend: trendRows.map((r) => ({ period: r.period, total: Number(r.total) })),
    environmentalImpact: {
      estimatedRecyclableKg: Math.round(recyclableKg * 100) / 100,
      disclaimer: DISCLAIMER,
    },
  };
};

module.exports = { getHistory, getStats };
