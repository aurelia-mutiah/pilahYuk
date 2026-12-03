const path = require('path');
require('dotenv').config();

const invalid = [];

const str = (name, fallback = '') => {
  const v = process.env[name];
  return v === undefined || v.trim() === '' ? fallback : v.trim();
};

const required = (name) => {
  const v = str(name);
  if (v === '') invalid.push(`${name} (wajib diisi)`);
  return v;
};

const num = (name, fallback, { int = false, min = 0 } = {}) => {
  const raw = str(name);
  if (raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < min || (int && !Number.isInteger(n))) {
    invalid.push(`${name} (angka tidak valid)`);
    return fallback;
  }
  return n;
};

const bool = (name, fallback) => {
  const raw = str(name).toLowerCase();
  if (raw === '') return fallback;
  if (['true', '1'].includes(raw)) return true;
  if (['false', '0'].includes(raw)) return false;
  invalid.push(`${name} (harus true atau false)`);
  return fallback;
};

const env = {
  nodeEnv: str('NODE_ENV', 'development'),
  port: num('PORT', 5000, { int: true, min: 1 }),
  corsOrigin: str('CORS_ORIGIN'),
  databaseUrl: required('DATABASE_URL'),
  dbSsl: bool('DB_SSL', true),
  dbPoolMax: num('DB_POOL_MAX', 5, { int: true, min: 1 }),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: str('JWT_EXPIRES_IN', '24h'),
  cookieSameSite: str('COOKIE_SAMESITE', 'lax'),
  uploadDir: path.resolve(str('UPLOAD_DIR', './uploads')),
  photoStorage: str('PHOTO_STORAGE', 'disk').toLowerCase(),
  azureStorageAccount: str('AZURE_STORAGE_ACCOUNT', ''),
  azureStorageContainer: str('AZURE_STORAGE_CONTAINER', 'photos'),
  azureStorageConnectionString: str('AZURE_STORAGE_CONNECTION_STRING', ''),
  maxUploadMb: num('MAX_UPLOAD_MB', 5, { min: 0.1 }),
  aiServiceUrl: required('AI_SERVICE_URL').replace(/\/+$/, ''),
  aiServiceKey: str('AI_SERVICE_KEY'),
  aiTimeoutMs: num('AI_TIMEOUT_MS', 60000, { int: true, min: 1 }),
  confidenceThresholdMain: num('CONFIDENCE_THRESHOLD_MAIN', 0.7),
  confidenceThresholdSub: num('CONFIDENCE_THRESHOLD_SUB', 0.7),
  aiModelVersion: str('AI_MODEL_VERSION', 'siglip-api'),
};

if (!['lax', 'strict', 'none'].includes(env.cookieSameSite.toLowerCase())) {
  invalid.push('COOKIE_SAMESITE (harus lax, strict, atau none)');
}

if (!['disk', 'blob'].includes(env.photoStorage)) {
  invalid.push('PHOTO_STORAGE (harus disk atau blob)');
} else if (
  env.photoStorage === 'blob' &&
  env.azureStorageConnectionString === '' &&
  env.azureStorageAccount === ''
) {
  invalid.push(
    'AZURE_STORAGE_CONNECTION_STRING atau AZURE_STORAGE_ACCOUNT (salah satu wajib diisi bila PHOTO_STORAGE=blob)',
  );
}

if (invalid.length > 0) {
  console.error(
    `Konfigurasi environment tidak valid. Periksa variabel: ${invalid.join(', ')}`,
  );
  process.exit(1);
}

module.exports = { env };
