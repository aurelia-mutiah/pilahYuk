const db = require('../config/db');

const toJson = (v) => (v === null || v === undefined ? null : JSON.stringify(v));

const insertDetection = async ({
  id,
  userId,
  category,
  confidence,
  isLowConfidence,
  subCategory,
  subConfidence,
  isSubLowConfidence,
  mainProbabilities,
  subProbabilities,
  photoPath,
  photoMime,
  modelVersion,
  inferenceMs,
}) => {
  const { rows } = await db.query(
    `INSERT INTO detections
       (id, user_id, category, confidence, is_low_confidence,
        sub_category, sub_confidence, is_sub_low_confidence,
        main_probabilities, sub_probabilities,
        photo_path, photo_mime, model_version, inference_ms)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11, $12, $13, $14)
     RETURNING id, created_at`,
    [
      id,
      userId,
      category,
      confidence,
      isLowConfidence,
      subCategory ?? null,
      subConfidence ?? null,
      isSubLowConfidence,
      toJson(mainProbabilities),
      toJson(subProbabilities),
      photoPath,
      photoMime,
      modelVersion,
      inferenceMs === null || inferenceMs === undefined ? null : Math.round(inferenceMs),
    ],
  );
  return { id: rows[0].id, createdAt: rows[0].created_at };
};

const findPhotoPathByIdAndUser = async (id, userId) => {
  const { rows } = await db.query(
    'SELECT photo_path FROM detections WHERE id = $1 AND user_id = $2',
    [id, userId],
  );
  return rows[0] ? rows[0].photo_path : null;
};

const findHistoryByUser = async (userId, limit, offset) => {
  const { rows } = await db.query(
    `SELECT id, category, confidence, is_low_confidence,
            sub_category, sub_confidence, is_sub_low_confidence, created_at
       FROM detections
      WHERE user_id = $1
      ORDER BY created_at DESC, id DESC
      LIMIT $2 OFFSET $3`,
    [userId, limit, offset],
  );
  return rows;
};

const countByUser = async (userId) => {
  const { rows } = await db.query(
    'SELECT count(*)::int AS total FROM detections WHERE user_id = $1',
    [userId],
  );
  return rows[0].total;
};

const countsByCategoryAndSub = async (userId) => {
  const { rows } = await db.query(
    `SELECT category, sub_category, count(*)::int AS total
       FROM detections
      WHERE user_id = $1
      GROUP BY category, sub_category`,
    [userId],
  );
  return rows;
};

// 12 minggu terbaru (zona Asia/Jakarta), dikembalikan terurut naik.
const weeklyTrendByUser = async (userId, weeks = 12) => {
  const { rows } = await db.query(
    `SELECT period, total FROM (
       SELECT to_char(date_trunc('week', created_at AT TIME ZONE 'Asia/Jakarta'), 'IYYY-"W"IW') AS period,
              count(*)::int AS total
         FROM detections
        WHERE user_id = $1
        GROUP BY 1
        ORDER BY 1 DESC
        LIMIT $2
     ) recent
     ORDER BY period ASC`,
    [userId, weeks],
  );
  return rows;
};

module.exports = {
  insertDetection,
  findPhotoPathByIdAndUser,
  findHistoryByUser,
  countByUser,
  countsByCategoryAndSub,
  weeklyTrendByUser,
};
