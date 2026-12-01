const db = require('../config/db');

// subCategory null/undefined = panduan umum kategori (sub_category is null).
const findByCategoryAndSub = async (category, subCategory) => {
  const hasSub = subCategory !== null && subCategory !== undefined;
  const { rows } = hasSub
    ? await db.query(
        `SELECT title, instructions, is_hazard_warning
           FROM guidance_content
          WHERE category = $1 AND sub_category = $2`,
        [category, subCategory],
      )
    : await db.query(
        `SELECT title, instructions, is_hazard_warning
           FROM guidance_content
          WHERE category = $1 AND sub_category IS NULL`,
        [category],
      );
  const row = rows[0];
  if (!row) return null;
  return {
    title: row.title,
    instructions: row.instructions,
    isHazardWarning: row.is_hazard_warning,
  };
};

module.exports = { findByCategoryAndSub };
