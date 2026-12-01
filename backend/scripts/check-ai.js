// Uji manual klien AI: node scripts/check-ai.js ./foto.jpg [--bad-url | --timeout-1ms]
// Hanya mencetak hasil klasifikasi; URL/kunci layanan tidak pernah dicetak.
const fs = require('fs');

const args = process.argv.slice(2);
const badUrl = args.includes('--bad-url');
const timeout1 = args.includes('--timeout-1ms');
const photoPath = args.find((a) => !a.startsWith('--'));

// Override harus sebelum config/env dimuat (dotenv tidak menimpa env yang sudah ada).
if (badUrl) process.env.AI_SERVICE_URL = 'http://127.0.0.1:1';
if (timeout1) process.env.AI_TIMEOUT_MS = '1';

const { classify } = require('../src/services/aiClassifier.service');

const main = async () => {
  if (!photoPath) {
    console.log('Pemakaian: node scripts/check-ai.js ./foto.jpg [--bad-url | --timeout-1ms]');
    process.exit(2);
  }
  const buffer = fs.readFileSync(photoPath);
  const expectWarming = badUrl || timeout1;
  const label = badUrl ? '--bad-url' : '--timeout-1ms';

  const savedLog = console.error;
  console.error = () => {};
  try {
    const r = await classify(buffer);
    console.error = savedLog;
    if (expectWarming) {
      console.log(`GAGAL  ${label} -> seharusnya AI_WARMING_UP, tetapi berhasil`);
      process.exit(1);
    }
    console.log('category      :', r.category);
    console.log('subCategory   :', r.subCategory);
    console.log('confidence    :', r.confidence);
    console.log('subConfidence :', r.subConfidence);
    console.log('inferenceMs   :', r.inferenceMs);
  } catch (e) {
    console.error = savedLog;
    if (expectWarming) {
      const ok = e.code === 'AI_WARMING_UP' && e.status === 503;
      console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${label} -> ${e.status} ${e.code}`);
      process.exit(ok ? 0 : 1);
    }
    console.log(`GAGAL  ${e.status || ''} ${e.code || e.name}`);
    process.exit(1);
  }
};

main();
