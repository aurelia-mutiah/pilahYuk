// Membuka koneksi database (hanya baca). Jalankan setelah mencoba POST /api/detections.
// Tidak mencetak user_id maupun probabilities.
const fs = require('fs/promises');
const { pool } = require('../src/config/db');
const { env } = require('../src/config/env');

const main = async () => {
  const { rows: countRows } = await pool.query('SELECT count(*)::int AS n FROM detections');
  let jpgCount = 0;
  try {
    const files = await fs.readdir(env.uploadDir);
    jpgCount = files.filter((f) => f.toLowerCase().endsWith('.jpg')).length;
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  console.log(`Baris detections : ${countRows[0].n}`);
  console.log(`Berkas *.jpg     : ${jpgCount}`);

  const { rows } = await pool.query(
    `SELECT id, category, sub_category, confidence, is_low_confidence, photo_path
       FROM detections
      ORDER BY created_at DESC
      LIMIT 3`,
  );
  console.log('3 baris terbaru:');
  console.table(rows);
};

main()
  .catch((e) => {
    console.error('Pengecekan gagal:', e.code || e.name);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
