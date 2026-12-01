const fs = require('fs');
const express = require('express');
const { env } = require('../config/env');
const { query } = require('../config/db');

const router = express.Router();

const DB_TIMEOUT_MS = 3000;

const checkDatabase = async () => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), DB_TIMEOUT_MS);
  });
  try {
    await Promise.race([query('select 1'), timeout]);
    return 'ok';
  } catch (err) {
    console.error('Health check database gagal:', err.code || err.name);
    return 'fail';
  } finally {
    clearTimeout(timer);
  }
};

const checkUploadDir = async () => {
  try {
    await fs.promises.access(env.uploadDir, fs.constants.W_OK);
    return 'ok';
  } catch (err) {
    console.error('Health check uploadDir gagal:', err.code || err.name);
    return 'fail';
  }
};

router.get('/health', async (req, res) => {
  if (req.query.deep !== '1') {
    return res.json({ status: 'ok' });
  }

  const body = { database: await checkDatabase() };
  if (env.uploadDir) body.uploadDir = await checkUploadDir();

  const healthy = Object.values(body).every((v) => v === 'ok');
  return res
    .status(healthy ? 200 : 503)
    .json({ status: healthy ? 'ok' : 'error', ...body });
});

module.exports = router;
