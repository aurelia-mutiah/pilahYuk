// Membuka koneksi database (hanya baca). Pemakaian: node scripts/check-stats.js <email>
// Mencetak hitungan LANGSUNG dari SQL sebagai pembanding hasil GET /me/stats.
// Tidak mencetak password hash maupun data sensitif lain.
const { pool } = require('../src/config/db');

const main = async () => {
  const email = process.argv[2];
  if (!email) {
    console.error('Pemakaian: node scripts/check-stats.js <email>');
    process.exitCode = 1;
    return;
  }

  const { rows: users } = await pool.query(
    'SELECT id FROM users WHERE lower(email) = lower($1)',
    [email],
  );
  if (users.length === 0) {
    console.error('Pengguna tidak ditemukan.');
    process.exitCode = 1;
    return;
  }
  const userId = users[0].id;

  const { rows: total } = await pool.query(
    'SELECT count(*)::int AS total FROM detections WHERE user_id = $1',
    [userId],
  );
  console.log(`Total baris: ${total[0].total}`);

  const { rows: byCategory } = await pool.query(
    `SELECT category, count(*)::int AS total
       FROM detections WHERE user_id = $1
      GROUP BY category ORDER BY category`,
    [userId],
  );
  console.log('Per kategori:');
  console.table(byCategory);

  const { rows: bySub } = await pool.query(
    `SELECT category, sub_category, count(*)::int AS total
       FROM detections WHERE user_id = $1
      GROUP BY category, sub_category ORDER BY category, sub_category`,
    [userId],
  );
  console.log('Per sub-kategori:');
  console.table(bySub);

  const { rows: byWeek } = await pool.query(
    `SELECT to_char(date_trunc('week', created_at AT TIME ZONE 'Asia/Jakarta'), 'IYYY-"W"IW') AS period,
            count(*)::int AS total
       FROM detections WHERE user_id = $1
      GROUP BY 1 ORDER BY 1`,
    [userId],
  );
  console.log('Per minggu (Asia/Jakarta):');
  console.table(byWeek);
};

main()
  .catch((e) => {
    console.error('Pengecekan gagal:', e.code || e.name);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
