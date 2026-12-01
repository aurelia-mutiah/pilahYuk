// Uji manual middleware upload: node scripts/check-upload.js
// Butuh env wajib (DATABASE_URL, JWT_SECRET, AI_SERVICE_URL); tidak memanggil DB/AI.
const express = require('express');
const { upload } = require('../src/middlewares/upload');
const { errorHandler } = require('../src/middlewares/errorHandler');

let failed = 0;
const report = (ok, name, detail) => {
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${name}${ok ? '' : ` -> ${detail}`}`);
  if (!ok) failed += 1;
};

const jpeg = Buffer.concat([
  Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]),
  Buffer.from('JFIF\0'),
  Buffer.alloc(64, 1),
  Buffer.from([0xff, 0xd9]),
]);

const send = async (base, buf, type, filename) => {
  const form = new FormData();
  if (buf) form.append('photo', new Blob([buf], { type }), filename);
  else form.append('lain', 'x');
  const res = await fetch(`${base}/t`, { method: 'POST', body: form });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, code: body.code || null };
};

const check = (name, r, status, code) =>
  report(r.status === status && (code === undefined || r.code === code), name, `${r.status} ${r.code}`);

const main = async () => {
  const app = express();
  app.post('/t', upload, (req, res) => res.json({ ok: true }));
  app.use(errorHandler);
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  const savedLog = console.error;
  console.error = () => {}; // errorHandler mencetak log; tidak perlu di output uji
  const cases = [];
  try {
    cases.push(['JPEG valid kecil -> 200', await send(base, jpeg, 'image/jpeg', 'a.jpg'), 200]);
    const big = Buffer.concat([jpeg, Buffer.alloc(6 * 1024 * 1024, 1)]);
    cases.push(['6 MB -> 413 PHOTO_TOO_LARGE', await send(base, big, 'image/jpeg', 'b.jpg'), 413, 'PHOTO_TOO_LARGE']);
    cases.push([
      'PDF -> 415 UNSUPPORTED_PHOTO_TYPE',
      await send(base, Buffer.from('%PDF-1.4 contoh'), 'application/pdf', 'c.pdf'),
      415,
      'UNSUPPORTED_PHOTO_TYPE',
    ]);
    cases.push([
      '.jpg berisi teks -> 415 UNSUPPORTED_PHOTO_TYPE',
      await send(base, Buffer.from('ini bukan gambar sama sekali'), 'image/jpeg', 'd.jpg'),
      415,
      'UNSUPPORTED_PHOTO_TYPE',
    ]);
    cases.push(['tanpa berkas -> 400 PHOTO_REQUIRED', await send(base, null), 400, 'PHOTO_REQUIRED']);
  } finally {
    console.error = savedLog;
    server.close();
  }
  for (const [name, r, status, code] of cases) check(name, r, status, code);
  process.exit(failed > 0 ? 1 : 0);
};

main().catch((e) => {
  console.log(`GAGAL  skrip error: ${e.message}`);
  process.exit(1);
});
