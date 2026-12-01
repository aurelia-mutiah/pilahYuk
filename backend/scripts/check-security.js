// Uji hitam keamanan & error (BE-12). Butuh server berjalan (BASE_URL, default http://localhost:5000)
// dan .env untuk DB (pembersihan). Pemakaian: node scripts/check-security.js
// Tidak pernah memanggil layanan AI: hanya berkas 0 byte dan PDF yang diunggah.
const crypto = require('node:crypto');
const { pool, query } = require('../src/config/db');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
const PASSWORD = `Pw-${crypto.randomUUID()}`;
const COOKIE_NAME = 'pilahyuk_token';
const FORBIDDEN_WORDS = ['password', 'hash', '$2b$'];

let failed = 0;
const check = (label, cond, detail) => {
  if (cond) {
    console.log(`LULUS  ${label}`);
  } else {
    failed += 1;
    console.log(`GAGAL  ${label}${detail ? ` -> ${detail}` : ''}`);
  }
};

const request = async (method, path, { cookie, body, rawBody, form } = {}) => {
  const headers = {};
  if (cookie) headers.Cookie = `${COOKIE_NAME}=${cookie}`;
  let payload;
  if (form) {
    payload = form;
  } else if (rawBody !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = rawBody;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${BASE_URL}${path}`, { method, headers, body: payload });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: res.status, json, text, res };
};

const setCookieLines = (res) =>
  typeof res.headers.getSetCookie === 'function'
    ? res.headers.getSetCookie()
    : [res.headers.get('set-cookie') || ''];

const extractToken = (res) => {
  for (const line of setCookieLines(res)) {
    const m = new RegExp(`${COOKIE_NAME}=([^;]+)`).exec(line);
    if (m) return m[1];
  }
  return null;
};

const code = (r) => r.json && r.json.code;
const hasErrorShape = (r) =>
  r.json && typeof r.json.message === 'string' && typeof r.json.code === 'string';
const leaksSecrets = (text) => {
  const lower = text.toLowerCase();
  return FORBIDDEN_WORDS.filter((w) => lower.includes(w));
};

const run = async () => {
  const email = `sectest-${crypto.randomBytes(6).toString('hex')}@example.com`;
  const randomUuid = crypto.randomUUID();

  // a. nama berisi payload SQL diperlakukan sebagai teks
  let r = await request('POST', '/api/auth/register', {
    body: { name: "Sec Test ' OR 1=1 --", email, password: PASSWORD },
  });
  check('a1. register nama payload SQL -> 201', r.status === 201, `status ${r.status}`);

  // b. login dengan email payload SQL
  r = await request('POST', '/api/auth/login', {
    body: { email: "' OR 1=1 --", password: 'apa-saja' },
  });
  check(
    'b. login email payload SQL -> 400/401 (bukan 500/200)',
    r.status === 400 || r.status === 401,
    `status ${r.status}`,
  );

  // c. login benar
  const login = await request('POST', '/api/auth/login', { body: { email, password: PASSWORD } });
  const cookie = extractToken(login.res);
  check('a2. login pengguna payload SQL sukses', login.status === 200 && !!cookie, `status ${login.status}`);
  const leakC = leaksSecrets(login.text);
  check('c. body login tanpa password/hash/$2b$', leakC.length === 0, `muncul: ${leakC.join(', ')}`);
  if (!cookie) throw new Error('Login uji gagal; pengujian dihentikan');

  // d. endpoint terlindungi tidak membocorkan field sensitif
  for (const path of ['/api/auth/me', '/api/users/me/history', '/api/users/me/stats', '/api/leaderboard']) {
    r = await request('GET', path, { cookie });
    const leak = leaksSecrets(r.text);
    check(`d. GET ${path} 200 & tanpa kata sensitif`, r.status === 200 && leak.length === 0, `status ${r.status} ${leak.join(', ')}`);
  }

  // e. id bukan UUID -> 404
  for (const path of ['/api/detections/abc/photo', '/api/squads/abc']) {
    r = await request('GET', path, { cookie });
    check(
      `e. GET ${path} -> 404 { message, code }`,
      r.status === 404 && hasErrorShape(r) && code(r) === 'NOT_FOUND',
      `status ${r.status} code ${code(r)}`,
    );
  }

  // f. tanpa cookie -> 401 UNAUTHORIZED
  const unauth = [
    ['GET', '/api/auth/me'],
    ['GET', '/api/users/me/history'],
    ['GET', '/api/users/me/stats'],
    ['GET', '/api/leaderboard'],
    ['POST', '/api/detections'],
    ['POST', '/api/squads'],
    ['POST', '/api/squads/join'],
    ['GET', `/api/squads/${randomUuid}`],
    ['GET', `/api/detections/${randomUuid}/photo`],
  ];
  for (const [method, path] of unauth) {
    r = await request(method, path);
    check(
      `f. ${method} ${path} tanpa cookie -> 401 UNAUTHORIZED`,
      r.status === 401 && code(r) === 'UNAUTHORIZED' && hasErrorShape(r),
      `status ${r.status} code ${code(r)}`,
    );
  }

  // g. rute tidak ada
  r = await request('GET', '/api/tidak-ada');
  check(
    'g. GET /api/tidak-ada -> 404 { message, code }',
    r.status === 404 && hasErrorShape(r),
    `status ${r.status}`,
  );

  // h. JSON rusak
  r = await request('POST', '/api/auth/login', { rawBody: '{bukan json' });
  check(
    'h. body JSON rusak -> 400 BAD_REQUEST',
    r.status === 400 && code(r) === 'BAD_REQUEST',
    `status ${r.status} code ${code(r)}`,
  );

  // i. header
  const health = await request('GET', '/api/health');
  check('i1. /api/health tanpa x-powered-by', !health.res.headers.has('x-powered-by'));
  const cookieLine = setCookieLines(login.res).find((l) => l.startsWith(`${COOKIE_NAME}=`)) || '';
  check('i2. set-cookie memuat HttpOnly', /;\s*HttpOnly/i.test(cookieLine));
  check('i3. set-cookie memuat Path=/', /;\s*Path=\/(;|$)/i.test(cookieLine));

  // j. upload tidak valid (tanpa memanggil AI)
  const emptyForm = new FormData();
  emptyForm.append('photo', new Blob([], { type: 'image/jpeg' }), 'a.jpg');
  r = await request('POST', '/api/detections', { cookie, form: emptyForm });
  check(
    'j1. upload berkas 0 byte -> 400/415',
    r.status === 400 || r.status === 415,
    `status ${r.status}`,
  );
  const pdfForm = new FormData();
  pdfForm.append(
    'photo',
    new Blob(['%PDF-1.4 uji bukan gambar'], { type: 'application/pdf' }),
    'a.pdf',
  );
  r = await request('POST', '/api/detections', { cookie, form: pdfForm });
  check(
    'j2. upload PDF -> 415 UNSUPPORTED_PHOTO_TYPE',
    r.status === 415 && code(r) === 'UNSUPPORTED_PHOTO_TYPE',
    `status ${r.status} code ${code(r)}`,
  );

  // k. health deep tidak membocorkan teks infrastruktur
  r = await request('GET', '/api/health?deep=1');
  const lower = r.text.toLowerCase();
  const leaked = ['postgres', 'supabase', 'azurecontainerapps'].filter((w) => lower.includes(w));
  check('k. /api/health?deep=1 tanpa teks infrastruktur', leaked.length === 0, `muncul: ${leaked.join(', ')}`);
};

(async () => {
  try {
    await run();
  } catch (err) {
    failed += 1;
    console.log(`GAGAL  skrip berhenti: ${err && err.message}`);
  } finally {
    try {
      await query("DELETE FROM users WHERE email LIKE 'sectest-%@example.com'");
    } catch (err) {
      console.log(`PERINGATAN  pembersihan gagal: ${err && (err.code || err.name)}`);
    }
    await pool.end();
    console.log(failed === 0 ? '\nSemua pengujian LULUS' : `\n${failed} pengujian GAGAL`);
    process.exit(failed === 0 ? 0 : 1);
  }
})();
