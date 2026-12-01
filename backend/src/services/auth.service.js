const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');
const userRepository = require('../repositories/user.repository');

const BCRYPT_COST = 10;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Hash dummy agar bcrypt.compare tetap berjalan saat email tidak terdaftar.
const DUMMY_HASH = bcrypt.hashSync('pilahyuk-dummy-password', BCRYPT_COST);

const badRequest = () => new AppError(400, 'BAD_REQUEST', 'Permintaan tidak valid');
const unauthorized = () =>
  new AppError(401, 'UNAUTHORIZED', 'Sesi tidak valid, silakan login');

const toClientUser = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  squadId: row.squad_id || null,
});

const isNonEmptyString = (v) => typeof v === 'string' && v.trim() !== '';

const register = async (body) => {
  const { name, email, password } = body || {};
  if (!isNonEmptyString(name) || name.trim().length > 100) throw badRequest();
  if (!isNonEmptyString(email) || email.trim().length > 254 || !EMAIL_RE.test(email.trim())) {
    throw badRequest();
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    throw badRequest();
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  try {
    await userRepository.create({
      name: name.trim(),
      email: email.trim(),
      passwordHash,
    });
  } catch (err) {
    if (err && err.code === '23505') {
      throw new AppError(409, 'EMAIL_TAKEN', 'Email sudah terdaftar');
    }
    throw err;
  }
};

const login = async (body) => {
  const { email, password } = body || {};
  if (!isNonEmptyString(email) || typeof password !== 'string' || password === '') {
    throw badRequest();
  }

  const user = await userRepository.findByEmail(email.trim());
  const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !ok) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email atau password salah');
  }

  const token = jwt.sign({ sub: user.id }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
  return { user: toClientUser(user), token };
};

const me = async (userId) => {
  const user = userId ? await userRepository.findById(userId) : null;
  if (!user) throw unauthorized();
  return toClientUser(user);
};

module.exports = { register, login, me };
