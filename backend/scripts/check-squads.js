// Uji menyeluruh Squad (4a-4e). Butuh server berjalan (BASE_URL, default http://localhost:5000)
// dan .env untuk DB (pembersihan). Pemakaian: node scripts/check-squads.js
const crypto = require('node:crypto');
const { pool } = require('../src/config/db');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
const PASSWORD = `Pw-${crypto.randomUUID()}`;
const COOKIE_NAME = 'pilahyuk_token';

let failed = 0;
const check = (label, cond, detail) => {
  if (cond) {
    console.log(`LULUS  ${label}`);
  } else {
    failed += 1;
    console.log(`GAGAL  ${label}${detail ? ` -> ${detail}` : ''}`);
  }
};

const request = async (method, path, { cookie, body } = {}) => {
  const headers = {};
  if (cookie) headers.Cookie = `${COOKIE_NAME}=${cookie}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, json, res };
};

const extractToken = (res) => {
  const lines =
    typeof res.headers.getSetCookie === 'function'
      ? res.headers.getSetCookie()
      : [res.headers.get('set-cookie') || ''];
  for (const line of lines) {
    const m = new RegExp(`${COOKIE_NAME}=([^;]+)`).exec(line);
    if (m) return m[1];
  }
  return null;
};

const makeUser = async (label) => {
  const email = `squadtest-${crypto.randomBytes(6).toString('hex')}@example.com`;
  const reg = await request('POST', '/api/auth/register', {
    body: { name: `Uji ${label}`, email, password: PASSWORD },
  });
  if (reg.status !== 201) throw new Error(`Registrasi ${label} gagal (${reg.status})`);
  const login = await request('POST', '/api/auth/login', {
    body: { email, password: PASSWORD },
  });
  const cookie = extractToken(login.res);
  if (login.status !== 200 || !cookie) throw new Error(`Login ${label} gagal`);
  return { cookie };
};

const code = (r) => r.json && r.json.code;

const run = async () => {
  const users = {};
  for (const l of ['A', 'B', 'C', 'D', 'E']) users[l] = await makeUser(l);

  // a
  let r = await request('POST', '/api/squads', { body: { name: 'Kos Melati Test' } });
  check('a. buat squad tanpa cookie -> 401', r.status === 401, `status ${r.status}`);

  // b
  r = await request('POST', '/api/squads', { cookie: users.A.cookie, body: { name: 'ab' } });
  check('b. nama "ab" -> 400', r.status === 400, `status ${r.status}`);

  // c
  r = await request('POST', '/api/squads', {
    cookie: users.A.cookie,
    body: { name: 'Kos Melati Test' },
  });
  const squad = r.json || {};
  check('c1. buat squad -> 201', r.status === 201, `status ${r.status}`);
  check(
    'c2. inviteCode cocok pola',
    typeof squad.inviteCode === 'string' && /^[A-HJ-KM-NP-Z2-9]{8}$/.test(squad.inviteCode),
  );
  r = await request('GET', '/api/auth/me', { cookie: users.A.cookie });
  check(
    'c3. /me squadId sama',
    r.status === 200 && r.json && r.json.user && r.json.user.squadId === squad.squadId,
  );

  // d
  r = await request('POST', '/api/squads', {
    cookie: users.A.cookie,
    body: { name: 'Squad Kedua' },
  });
  check('d. buat lagi -> 409 ALREADY_IN_SQUAD', r.status === 409 && code(r) === 'ALREADY_IN_SQUAD', `status ${r.status}`);

  // e
  r = await request('POST', '/api/squads/join', {
    cookie: users.B.cookie,
    body: { inviteCode: 'ZZZZZZZZ' },
  });
  check('e1. kode salah -> 404 INVALID_INVITE_CODE', r.status === 404 && code(r) === 'INVALID_INVITE_CODE', `status ${r.status}`);
  r = await request('POST', '/api/squads/join', { cookie: users.B.cookie });
  check('e2. tanpa body -> 400', r.status === 400, `status ${r.status}`);
  r = await request('POST', '/api/squads/join', {
    cookie: users.B.cookie,
    body: { inviteCode: String(squad.inviteCode).toLowerCase() },
  });
  check('e3. kode benar (huruf kecil) -> 200', r.status === 200, `status ${r.status}`);
  r = await request('POST', '/api/squads/join', {
    cookie: users.B.cookie,
    body: { inviteCode: squad.inviteCode },
  });
  check('e4. join lagi -> 409 ALREADY_IN_SQUAD', r.status === 409 && code(r) === 'ALREADY_IN_SQUAD', `status ${r.status}`);
  r = await request('GET', '/api/auth/me', { cookie: users.B.cookie });
  check('e5. /me B squadId = squad A', r.json && r.json.user && r.json.user.squadId === squad.squadId);

  // f
  r = await request('GET', `/api/squads/${squad.squadId}`, { cookie: users.A.cookie });
  const d = r.json || {};
  check('f1. detail -> 200', r.status === 200, `status ${r.status}`);
  check('f2. inviteCode ada', typeof d.inviteCode === 'string' && d.inviteCode.length > 0);
  check('f3. members 2 orang', Array.isArray(d.members) && d.members.length === 2);
  check(
    'f4. score weekly/monthly/allTime angka',
    d.score &&
      ['weekly', 'monthly', 'allTime'].every((k) => typeof d.score[k] === 'number'),
  );

  // g
  r = await request('GET', `/api/squads/${squad.squadId}`, { cookie: users.C.cookie });
  check('g1. bukan anggota -> 404', r.status === 404, `status ${r.status}`);
  r = await request('GET', '/api/squads/abc', { cookie: users.C.cookie });
  check('g2. id bukan UUID -> 404', r.status === 404, `status ${r.status}`);

  // h
  const joinBody = { inviteCode: squad.inviteCode };
  const hs = await Promise.all([
    request('POST', '/api/squads/join', { cookie: users.D.cookie, body: joinBody }),
    request('POST', '/api/squads/join', { cookie: users.D.cookie, body: joinBody }),
  ]);
  const hSt = hs.map((x) => x.status).sort();
  check('h. race join -> tepat satu 200 dan satu 409', hSt[0] === 200 && hSt[1] === 409, hSt.join(','));

  // i
  const is = await Promise.all([
    request('POST', '/api/squads', { cookie: users.E.cookie, body: { name: 'Race Satu' } }),
    request('POST', '/api/squads', { cookie: users.E.cookie, body: { name: 'Race Dua' } }),
  ]);
  const iSt = is.map((x) => x.status).sort();
  check('i. race buat -> tepat satu 201 dan satu 409', iSt[0] === 201 && iSt[1] === 409, iSt.join(','));
};

const cleanup = async () => {
  await pool.query(
    `DELETE FROM squads WHERE created_by IN
       (SELECT id FROM users WHERE email LIKE 'squadtest-%@example.com')`,
  );
  await pool.query("DELETE FROM users WHERE email LIKE 'squadtest-%@example.com'");
};

const main = async () => {
  try {
    await run();
  } catch (err) {
    failed += 1;
    console.log(`GAGAL  kesalahan tak terduga -> ${err.message}`);
  } finally {
    try {
      await cleanup();
      console.log('Data uji dibersihkan.');
    } catch (err) {
      failed += 1;
      console.log(`GAGAL  pembersihan -> ${err.code || err.name}`);
    }
    await pool.end();
  }
  console.log(failed === 0 ? 'SEMUA LULUS' : `${failed} KASUS GAGAL`);
  if (failed > 0) process.exitCode = 1;
};

main();
