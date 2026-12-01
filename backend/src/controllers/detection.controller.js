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
    const absolutePath = await detectionService.getPhotoForUser(
      req.params.detectionId,
      req.user.id,
    );
    res.set('Content-Type', 'image/jpeg');
    res.set('Cache-Control', 'private, max-age=86400');
    res.sendFile(absolutePath, (err) => {
      if (!err) return;
      if (err.code === 'ENOENT') {
        return next(new AppError(404, 'NOT_FOUND', 'Foto tidak ditemukan'));
      }
      return next(err);
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, getPhoto };
