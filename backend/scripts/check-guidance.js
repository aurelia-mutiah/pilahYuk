// Membuka koneksi database: jalankan hanya setelah `npm run db:migrate` dan `npm run db:seed`.
const { pool } = require('../src/config/db');
const { getGuidance } = require('../src/services/guidance.service');

let failed = 0;
const report = (ok, name, detail) => {
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${name}${ok ? '' : ` -> ${detail}`}`);
  if (!ok) failed += 1;
};

const check = async (name, input, predicate) => {
  try {
    const r = await getGuidance(input);
    report(predicate(r), name, JSON.stringify(r));
  } catch (e) {
    report(false, name, `error: ${e.code || e.name}`);
  }
};

const main = async () => {
  await check(
    'B3 + Baterai (yakin)',
    { category: 'B3', subCategory: 'Baterai', isSubLowConfidence: false },
    (r) => r.isHazardWarning === true && r.title === 'Baterai Bekas',
  );
  await check(
    'B3 tanpa sub-label',
    { category: 'B3', subCategory: null, isSubLowConfidence: false },
    (r) => r.isHazardWarning === true && r.title === 'Waspada: Limbah B3',
  );
  await check(
    'B3 + Baterai (sub tidak yakin) -> panduan kategori',
    { category: 'B3', subCategory: 'Baterai', isSubLowConfidence: true },
    (r) => r.isHazardWarning === true && r.title === 'Waspada: Limbah B3',
  );
  await check(
    'Organik + Sisa_Makanan',
    { category: 'Organik', subCategory: 'Sisa_Makanan', isSubLowConfidence: false },
    (r) => r.isHazardWarning === false,
  );
  await check(
    'Anorganik + Tekstil',
    { category: 'Anorganik', subCategory: 'Tekstil', isSubLowConfidence: false },
    (r) => r.title === 'Tekstil / Pakaian',
  );

  try {
    const { rows } = await pool.query('SELECT count(*)::int AS n FROM guidance_content');
    report(rows[0].n === 11, 'jumlah baris guidance_content = 11', `ditemukan ${rows[0].n}`);
  } catch (e) {
    report(false, 'jumlah baris guidance_content = 11', `error: ${e.code || e.name}`);
  }
};

main()
  .catch((e) => {
    console.error('Pengecekan gagal:', e.code || e.name);
    failed += 1;
  })
  .finally(async () => {
    await pool.end();
    if (failed > 0) {
      console.log(`\n${failed} kasus GAGAL`);
      process.exit(1);
    }
    console.log('\nSemua kasus LULUS');
  });
