
async function findGuidance(
  db,
  category,
  subCategory,
  useSub
) {
  const collection = db.collection('guidance_content');

  let doc = null;

  // Prioritaskan panduan sublabel jika diizinkan.
  if (useSub && subCategory) {
    doc = await collection.findOne({
      category,
      subCategory,
    });
  }

  // Fallback ke panduan kategori utama.
  if (!doc) {
    doc = await collection.findOne({
      category,
      subCategory: null,
    });
  }

  // Pengaman apabila panduan belum tersedia.
  if (!doc) {
    return {
      title: 'Panduan belum tersedia',
      instructions:
        category === 'B3'
          ? 'Jangan campurkan dengan sampah biasa. Hubungi fasilitas pengelolaan limbah resmi.'
          : 'Silakan pilah sesuai kategori hasil.',
      isHazardWarning: category === 'B3',
    };
  }

  return {
    title: doc.title,
    instructions: doc.instructions,
    isHazardWarning:
      category === 'B3' || !!doc.isHazardWarning,
  };
}

async function getGuidance(
  category,
  subCategory,
  useSub
) {
  const { getDb } = require('../config/db');

  return findGuidance(
    getDb(),
    category,
    subCategory,
    useSub
  );
}

module.exports = {
  getGuidance,
  findGuidance,
};
