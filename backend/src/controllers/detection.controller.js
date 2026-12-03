const detectionService = require('../services/detection.service');
const { AppError } = require('../utils/AppError');

const create = async (req, res, next) => {
  try {
    const result = await detectionService.createDetection({
      userId: req.user.id,
      buffer: req.file.buffer,
    });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

const getPhoto = async (req, res, next) => {
  try {
    const { stream } = await detectionService.getPhotoForUser(
      req.params.detectionId,
      req.user.id,
    );
    res.set('Content-Type', 'image/jpeg');
    res.set('Cache-Control', 'private, max-age=86400');

    stream.on('error', (err) => {
      if (res.headersSent) return res.destroy();
      res.removeHeader('Content-Type');
      res.removeHeader('Cache-Control');
      if (err && (err.code === 'ENOENT' || err.statusCode === 404)) {
        return next(new AppError(404, 'NOT_FOUND', 'Foto tidak ditemukan'));
      }
      return next(err);
    });
    // Klien memutus koneksi sebelum selesai -> hentikan stream.
    res.on('close', () => {
      if (!res.writableFinished) stream.destroy();
    });
    stream.pipe(res);
  } catch (err) {
    next(err);
  }
};

module.exports = { create, getPhoto };
