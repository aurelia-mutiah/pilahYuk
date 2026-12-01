const { Pool } = require('pg');
const { env } = require('./env');

const pool = new Pool({
  connectionString: env.databaseUrl,
  max: env.dbPoolMax,
  ssl: env.dbSsl ? { rejectUnauthorized: false } : false,
});

// Hanya catat kode/nama error agar detail koneksi tidak bocor; proses tetap hidup.
pool.on('error', (err) => {
  console.error('Kesalahan pada koneksi idle database:', err.code || err.name);
});

const query = (text, params) => pool.query(text, params);

const withTransaction = async (fn) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackErr) {
      console.error('Rollback gagal:', rollbackErr.code || rollbackErr.name);
    }
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { pool, query, withTransaction };
