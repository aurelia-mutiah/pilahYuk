const jwt = require('jsonwebtoken');

const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');

const COOKIE_NAME = 'pilahyuk_token';

const requireAuth = (req, res, next) => {
  const token = req.cookies && req.cookies[COOKIE_NAME];
  try {
    if (!token) throw new Error('no token');
    const payload = jwt.verify(token, env.jwtSecret);
    if (!payload || typeof payload.sub !== 'string') throw new Error('bad payload');
    req.user = { id: payload.sub };
    return next();
  } catch {
    return next(new AppError(401, 'UNAUTHORIZED', 'Sesi tidak valid, silakan login'));
  }
};

module.exports = { requireAuth, COOKIE_NAME };
