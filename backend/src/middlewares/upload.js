const multer = require('multer');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

const unsupportedType = () =>
  new AppError(415, 'UNSUPPORTED_PHOTO_TYPE', 'Format foto tidak didukung (gunakan JPG/PNG/WebP)');

const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Math.floor(env.maxUploadMb * 1024 * 1024), files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME.includes(file.mimetype)) return cb(unsupportedType());
    return cb(null, true);
  },
}).single('photo');

// Cek bytes awal berkas; tidak mengandalkan mimetype dari klien.
const hasImageSignature = (buf) => {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return false;
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf.readUInt32BE(0) === 0x89504e47;
  const webp =
    buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP';
  return jpeg || png || webp;
};

const mapMulterError = (err) => {
  if (err instanceof AppError) return err;
  if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
    return new AppError(413, 'PHOTO_TOO_LARGE', 'Ukuran foto terlalu besar');
  }
  return new AppError(400, 'BAD_REQUEST', 'Permintaan tidak valid');
};

const upload = (req, res, next) => {
  parser(req, res, (err) => {
    if (err) return next(mapMulterError(err));
    if (!req.file) return next(new AppError(400, 'PHOTO_REQUIRED', 'Foto belum dipilih'));
    if (!hasImageSignature(req.file.buffer)) return next(unsupportedType());
    return next();
  });
};

module.exports = { upload, hasImageSignature };
