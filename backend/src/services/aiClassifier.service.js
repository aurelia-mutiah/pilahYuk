const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');
const { mapAiLabels } = require('../utils/labelMap');

const warmingUp = () =>
  new AppError(
    503,
    'AI_WARMING_UP',
    'Layanan pengenalan sampah sedang disiapkan, coba lagi sebentar lagi',
  );
const unavailable = () =>
  new AppError(503, 'AI_UNAVAILABLE', 'Layanan pengenalan sampah sedang tidak tersedia');
const detectionFailed = () =>
  new AppError(422, 'DETECTION_FAILED', 'Foto tidak dapat diproses, coba foto ulang');
const badResponse = () =>
  new AppError(502, 'AI_BAD_RESPONSE', 'Hasil pengenalan tidak valid, coba lagi');

// Log hanya jenis kegagalan/status; tanpa URL, header, atau body.
const logFailure = (what) => console.error('AI classifier gagal:', what);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isProb = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;
const isNullOrProb = (v) => v === null || isProb(v);
const isNullOrObj = (v) => v === null || isObj(v);

const validateBody = (b) => {
  if (!isObj(b)) throw badResponse();
  const subLabel = b.sub_label === undefined ? null : b.sub_label;
  const subConf = b.sub_confidence === undefined ? null : b.sub_confidence;
  const mainProbs = b.main_probabilities === undefined ? null : b.main_probabilities;
  const subProbs = b.sub_probabilities === undefined ? null : b.sub_probabilities;
  const inference = b.inference_time_ms === undefined ? null : b.inference_time_ms;

  const ok =
    typeof b.main_label === 'string' &&
    isProb(b.main_confidence) &&
    (subLabel === null || typeof subLabel === 'string') &&
    isNullOrProb(subConf) &&
    isNullOrObj(mainProbs) &&
    isNullOrObj(subProbs) &&
    (inference === null || (typeof inference === 'number' && Number.isFinite(inference)));
  if (!ok) throw badResponse();

  return { b, subLabel, subConf, mainProbs, subProbs, inference };
};

const classify = async (buffer) => {
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: 'image/jpeg' }), 'photo.jpg');

  const headers = {};
  if (env.aiServiceKey) headers['X-API-Key'] = env.aiServiceKey;

  let res;
  try {
    res = await fetch(`${env.aiServiceUrl}/predict`, {
      method: 'POST',
      body: form,
      headers,
      signal: AbortSignal.timeout(env.aiTimeoutMs),
    });
  } catch (err) {
    logFailure(err && err.name === 'TimeoutError' ? 'timeout' : 'network');
    throw warmingUp();
  }

  if (!res.ok) {
    const s = res.status;
    logFailure(`status ${s}`);
    if (s === 502 || s === 503 || s === 504) throw warmingUp();
    if (s === 401 || s === 403) throw unavailable();
    if (s >= 400 && s < 500) throw detectionFailed();
    throw unavailable();
  }

  let body;
  try {
    body = await res.json();
  } catch {
    logFailure('respons bukan JSON');
    throw badResponse();
  }

  let parsed;
  try {
    parsed = validateBody(body);
  } catch (err) {
    logFailure('respons tidak sesuai kontrak');
    throw err;
  }

  const { category, subCategory } = mapAiLabels(parsed.b.main_label, parsed.subLabel);
  return {
    category,
    subCategory,
    confidence: parsed.b.main_confidence,
    subConfidence: subCategory === null ? null : parsed.subConf,
    mainProbabilities: parsed.mainProbs,
    subProbabilities: parsed.subProbs,
    inferenceMs: parsed.inference,
  };
};

module.exports = { classify };
