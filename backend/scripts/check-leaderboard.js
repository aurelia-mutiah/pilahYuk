// Uji Leaderboard (Fase 5). Butuh server berjalan (BASE_URL, default http://localhost:5000)
// dan .env untuk DB (mengisi deteksi + pembersihan). Pemakaian: node scripts/check-leaderboard.js
const crypto = require('node:crypto');
const { pool } = require('../src/config/db');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
const PASSWORD = `Pw-${crypto.randomUUID()}`;
const COOKIE_NAME = 'pilahyuk_token';
const PREFIX = 'LBTest-';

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
  const email = `lbtest-${crypto.randomBytes(6).toString('hex')}@example.com`;
  const reg = await request('POST', '/api/auth/register', {
    body: { name: `Uji ${label}`, email, password: PASSWORD },
  });
  if (reg.status !== 201) throw new Error(`Registrasi ${label} gagal (${reg.status})`);
  const login = await request('POST', '/api/auth/login', {
    body: { email, password: PASSWORD },
  });
  const cookie = extractToken(login.res);
  if (login.status !== 200 || !cookie) throw new Error(`Login ${label} gagal`);
  const id = login.json && login.json.user && login.json.user.id;
  if (!id) throw new Error(`ID user ${label} tidak tersedia`);
  return { cookie, id };
};

const createSquad = async (user, name) => {
  const r = await request('POST', '/api/squads', { cookie: user.cookie, body: { name } });
  if (r.status !== 201) throw new Error(`Buat squad ${name} gagal (${r.status})`);
  return r.json;
};

const insertDetections = (userId, count, daysAgo) =>
  pool.query(
    `INSERT INTO detections
       (id, user_id, category, confidence, is_low_confidence, photo_path, model_version, created_at)
     SELECT gen_random_uuid(), $1, 'Anorganik', 0.9, false, 'lb-test.jpg', 'lb-test',
            now() - ($3::int * interval '1 day')
       FROM generate_series(1, $2::int)`,
    [userId, count, daysAgo],
  );

const lbTestOnly = (r) =>
  ((r.json && r.json.rankings) || []).filter((x) => x.squadName.startsWith(PREFIX));

const byName = (list, name) => list.find((x) => x.squadName === name);

const run = async () => {
  const P = await makeUser('P');
  const Q = await makeUser('Q');
  const R = await makeUser('R');
  const S = await makeUser('S');

  const squadP = await createSquad(P, `${PREFIX}P`);
  await createSquad(Q, `${PREFIX}Q`);
  await createSquad(S, `${PREFIX}S`);
  const join = await request('POST', '/api/squads/join', {
    cookie: R.cookie,
    body: { inviteCode: squadP.inviteCode },
  });
  if (join.status !== 200) throw new Error(`R gabung squad P gagal (${join.status})`);

  await insertDetections(P.id, 3, 1);
  await insertDetections(R.id, 1, 20);
  await insertDetections(P.id, 2, 40);
  await insertDetections(Q.id, 2, 2);

  // a
  let r = await request('GET', '/api/leaderboard');
  check('a. tanpa cookie -> 401', r.status === 401, `status ${r.status}`);

  // b
  r = await request('GET', '/api/leaderboard?period=abc', { cookie: P.cookie });
  check('b1. period=abc -> 400', r.status === 400, `status ${r.status}`);
  r = await request('GET', '/api/leaderboard?period=Weekly', { cookie: P.cookie });
  check('b2. period=Weekly -> 400', r.status === 400, `status ${r.status}`);

  // c
  r = await request('GET', '/api/leaderboard', { cookie: P.cookie });
  check(
    'c. tanpa period -> 200 dan "weekly"',
    r.status === 200 && r.json && r.json.period === 'weekly',
    `status ${r.status}`,
  );

  const expectPeriod = (tag, period, sp, sq, ss, ordered) =>
    request('GET', `/api/leaderboard?period=${period}`, { cookie: P.cookie }).then((res) => {
      const list = lbTestOnly(res);
      const p = byName(list, `${PREFIX}P`);
      const q = byName(list, `${PREFIX}Q`);
      const s = byName(list, `${PREFIX}S`);
      check(
        `${tag}. ${period}: P=${sp}, Q=${sq}, S=${ss}`,
        res.status === 200 && p && q && s && p.score === sp && q.score === sq && s.score === ss,
        p && q && s ? `P=${p.score} Q=${q.score} S=${s.score}` : `status ${res.status}`,
      );
      if (ordered) {
        check(
          `${tag}. ${period}: urutan P, Q, S dan rank P < Q < S`,
          list.map((x) => x.squadName).join(',') === `${PREFIX}P,${PREFIX}Q,${PREFIX}S` &&
            p.rank < q.rank &&
            q.rank < s.rank,
          list.map((x) => `${x.squadName}#${x.rank}`).join(','),
        );
      }
      return s;
    });

  // d, g
  const s = await expectPeriod('d', 'weekly', 3, 2, 0, true);
  check('g. squad S (skor 0) tetap muncul', Boolean(s));
  // e
  await expectPeriod('e', 'monthly', 4, 2, 0, false);
  // f
  await expectPeriod('f', 'allTime', 6, 2, 0, false);
};

const cleanup = async () => {
  const users = "(SELECT id FROM users WHERE email LIKE 'lbtest-%@example.com')";
  await pool.query(`DELETE FROM detections WHERE user_id IN ${users}`);
  await pool.query(`DELETE FROM squads WHERE created_by IN ${users}`);
  await pool.query("DELETE FROM users WHERE email LIKE 'lbtest-%@example.com'");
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
