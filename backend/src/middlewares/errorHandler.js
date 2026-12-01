const { AppError } = require('../utils/AppError');

const notFound = (req, res) => {
  res.status(404).json({ message: 'Not found', code: 'NOT_FOUND' });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Log hanya field aman; pesan error non-AppError (mis. pg/jaringan) bisa memuat host/detail.
  const safeMessage = err instanceof AppError ? err.message : '';
  console.error('Error:', err && err.name, safeMessage, err && err.code);

  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message, code: err.code });
  }

  const status = err && (err.status || err.statusCode);
  if (Number.isInteger(status) && status >= 400 && status < 500) {
    return res
      .status(status)
      .json({ message: 'Permintaan tidak valid', code: 'BAD_REQUEST' });
  }
  return res
    .status(500)
    .json({ message: 'Terjadi kesalahan pada server', code: 'INTERNAL_ERROR' });
};

module.exports = { notFound, errorHandler };
