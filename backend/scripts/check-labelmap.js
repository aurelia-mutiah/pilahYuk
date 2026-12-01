const { mapAiLabels } = require('../src/utils/labelMap');

let failed = 0;
const report = (ok, name, detail) => {
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${name}${ok ? '' : ` -> ${detail}`}`);
  if (!ok) failed += 1;
};

const expectOk = (name, main, sub, expected) => {
  try {
    const r = mapAiLabels(main, sub);
    const ok = r.category === expected.category && r.subCategory === expected.subCategory;
    report(ok, name, JSON.stringify(r));
  } catch (e) {
    report(false, name, `error tak terduga: ${e.message}`);
  }
};

const expectBad = (name, main, sub) => {
  try {
    const r = mapAiLabels(main, sub);
    report(false, name, `tidak melempar: ${JSON.stringify(r)}`);
  } catch (e) {
    const ok = e.name === 'AppError' && e.status === 502 && e.code === 'AI_BAD_RESPONSE';
    report(ok, name, `${e.status} ${e.code}`);
  }
};

const valid = [
  ['Recylable', 'Anorganik', ['Tekstil', 'Kertas_Karton', 'Plastik_Kemasan']],
  ['Organik', 'Organik', ['Limbah_Biologis', 'Sisa_Makanan']],
  ['B3', 'B3', ['Baterai', 'Medis_Farmasi', 'Aerosol_Elektronik']],
];
for (const [main, category, subs] of valid) {
  for (const sub of subs) {
    expectOk(`valid ${main} + ${sub}`, main, sub, { category, subCategory: sub });
  }
  expectOk(`sub null ${main}`, main, null, { category, subCategory: null });
}
expectOk('sub undefined', 'B3', undefined, { category: 'B3', subCategory: null });

expectBad('B3 + Tekstil', 'B3', 'Tekstil');
expectBad('Organik + Baterai', 'Organik', 'Baterai');
expectBad('mainLabel tak dikenal "Foo"', 'Foo', null);
expectBad('mainLabel kosong', '', null);
expectBad('mainLabel bukan string', 123, null);
expectBad('subLabel tak dikenal', 'Organik', 'Foo');
expectBad('"Anorganik" bukan label model', 'Anorganik', null);

if (failed > 0) {
  console.log(`\n${failed} kasus GAGAL`);
  process.exit(1);
}
console.log('\nSemua kasus LULUS');
