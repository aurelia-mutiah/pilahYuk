const { env } = require('./config/env');
const { pool } = require('./config/db');
const app = require('./app');

const HOST = env.nodeEnv === 'production' ? '127.0.0.1' : 'localhost';

const server = app.listen(env.port, HOST, () => {
  console.log(`PilahYuk backend berjalan di http://localhost:${env.port}`);
});

const shutdown = (signal) => {
  console.log(`${signal} diterima, menutup server...`);
  server.close(async () => {
    try {
      await pool.end();
    } catch (err) {
      console.error('Gagal menutup pool database:', err.code || err.name);
    }
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
