const { env } = require('../config/env');
const { COOKIE_NAME } = require('../middlewares/auth');
const { toMs } = require('../utils/duration');
const authService = require('../services/auth.service');

const DEFAULT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

// Opsi yang sama dipakai saat set dan clear cookie.
const baseCookieOptions = () => ({
  httpOnly: true,
  sameSite: env.cookieSameSite,
  secure: env.nodeEnv === 'production',
  path: '/',
});

const register = async (req, res) => {
  await authService.register(req.body);
  res.status(201).json({ message: 'Registrasi berhasil' });
};

const login = async (req, res) => {
  const { user, token } = await authService.login(req.body);
  res.cookie(COOKIE_NAME, token, {
    ...baseCookieOptions(),
    maxAge: toMs(env.jwtExpiresIn) ?? DEFAULT_MAX_AGE_MS,
  });
  res.status(200).json({ user });
};

const me = async (req, res) => {
  const user = await authService.me(req.user.id);
  res.status(200).json({ user });
};

const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, baseCookieOptions());
  res.status(200).json({ message: 'Logout berhasil' });
};

module.exports = { register, login, me, logout };
