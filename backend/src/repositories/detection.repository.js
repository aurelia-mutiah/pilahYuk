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

module.exports = { insertDetection, findPhotoPathByIdAndUser };
