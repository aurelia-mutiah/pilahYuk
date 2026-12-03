const crypto = require('crypto');

const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');
const detectionRepository = require('../repositories/detection.repository');
const { savePhoto, getPhotoStream, deletePhoto } = require('./photoStorage.service');
const { classify } = require('./aiClassifier.service');
const { getGuidance } = require('./guidance.service');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const photoNotFound = () => new AppError(404, 'NOT_FOUND', 'Foto tidak ditemukan');

const createDetection = async ({ userId, buffer }) => {
  const detectionId = crypto.randomUUID();
  const photoPath = await savePhoto(detectionId, buffer);

  try {
    const ai = await classify(buffer);

    const isLowConfidence = ai.confidence < env.confidenceThresholdMain;
    const isSubLowConfidence =
      ai.subCategory !== null &&
      ai.subConfidence !== null &&
      ai.subConfidence !== undefined &&
      ai.subConfidence < env.confidenceThresholdSub;

    const guidance = await getGuidance({
      category: ai.category,
      subCategory: ai.subCategory,
      isSubLowConfidence,
    });

    const row = await detectionRepository.insertDetection({
      id: detectionId,
      userId,
      category: ai.category,
      confidence: ai.confidence,
      isLowConfidence,
      subCategory: ai.subCategory,
      subConfidence: ai.subConfidence,
      isSubLowConfidence,
      mainProbabilities: ai.mainProbabilities,
      subProbabilities: ai.subProbabilities,
      photoPath,
      photoMime: 'image/jpeg',
      modelVersion: env.aiModelVersion,
      inferenceMs: ai.inferenceMs,
    });

    return {
      detectionId,
      category: ai.category,
      confidence: ai.confidence,
      isLowConfidence,
      subCategory: ai.subCategory,
      subConfidence: ai.subConfidence,
      isSubLowConfidence,
      guidance: {
        title: guidance.title,
        instructions: guidance.instructions,
        isHazardWarning: guidance.isHazardWarning,
      },
      photoUrl: `/api/detections/${detectionId}/photo`,
      createdAt: new Date(row.createdAt).toISOString(),
    };
  } catch (err) {
    // Kompensasi: tidak ada foto yatim bila deteksi gagal. Log tanpa path.
    try {
      await deletePhoto(photoPath);
    } catch (delErr) {
      console.error('Gagal menghapus foto kompensasi:', delErr && (delErr.code || delErr.name));
    }
    throw err;
  }
};

const getPhotoForUser = async (detectionId, userId) => {
  if (typeof detectionId !== 'string' || !UUID_RE.test(detectionId)) throw photoNotFound();
  const photoPath = await detectionRepository.findPhotoPathByIdAndUser(detectionId, userId);
  if (!photoPath) throw photoNotFound();
  let result;
  try {
    result = await getPhotoStream(photoPath);
  } catch (err) {
    // Nama berkas tidak valid -> 404; kegagalan storage lain diteruskan (500).
    if (err && err.message === 'Nama berkas foto tidak valid') throw photoNotFound();
    throw err;
  }
  if (!result) throw photoNotFound();
  return result;
};

module.exports = { createDetection, getPhotoForUser };
