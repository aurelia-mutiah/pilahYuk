// [USULAN] bobot rata-rata per item, wajib disepakati tim; estimasi kasar.
// Satuan: kg per item. Kategori Organik dan B3 tidak dihitung (0 kg).
const WEIGHT_KG_BY_SUB_CATEGORY = {
  Plastik_Kemasan: 0.03,
  Kertas_Karton: 0.1,
  Tekstil: 0.25,
  Kaca_Logam: 0.3,
};

// Dipakai untuk item Anorganik yang sub_category-nya null atau tidak ada di tabel bobot
// (mis. Anorganik_Lainnya).
const DEFAULT_ANORGANIK = 0.05;

const DISCLAIMER = 'Estimasi, bukan pengukuran presisi';

module.exports = { WEIGHT_KG_BY_SUB_CATEGORY, DEFAULT_ANORGANIK, DISCLAIMER };
