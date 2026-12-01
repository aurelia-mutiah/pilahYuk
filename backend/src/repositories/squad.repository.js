const db = require('../config/db');

const insertSquad = async (client, { name, inviteCode, createdBy }) => {
  const { rows } = await client.query(
    'INSERT INTO squads (name, invite_code, created_by) VALUES ($1, $2, $3) RETURNING id',
    [name, inviteCode, createdBy],
  );
  return { id: rows[0].id };
};

const findByInviteCode = async (inviteCode) => {
  const { rows } = await db.query('SELECT id FROM squads WHERE invite_code = $1', [
    inviteCode,
  ]);
  return rows[0] ? { id: rows[0].id } : null;
};

const findById = async (id) => {
  const { rows } = await db.query(
    'SELECT id, name, invite_code FROM squads WHERE id = $1',
    [id],
  );
  if (!rows[0]) return null;
  return { id: rows[0].id, name: rows[0].name, inviteCode: rows[0].invite_code };
};

const listMembers = async (squadId) => {
  const { rows } = await db.query(
    'SELECT id, name FROM users WHERE squad_id = $1 ORDER BY name ASC, id ASC',
    [squadId],
  );
  return rows.map((r) => ({ userId: r.id, name: r.name }));
};

const scoreForSquad = async (squadId) => {
  const { rows } = await db.query(
    `SELECT count(d.id) FILTER (WHERE d.created_at >= now() - interval '7 days')::int  AS weekly,
            count(d.id) FILTER (WHERE d.created_at >= now() - interval '30 days')::int AS monthly,
            count(d.id)::int AS all_time
       FROM users u LEFT JOIN detections d ON d.user_id = u.id
      WHERE u.squad_id = $1`,
    [squadId],
  );
  const r = rows[0];
  return { weekly: r.weekly, monthly: r.monthly, allTime: r.all_time };
};

// Kunci atomik "satu pengguna satu squad": hanya berhasil bila squad_id masih null.
const setUserSquadIfNone = async (clientOrPool, userId, squadId) => {
  const { rows } = await clientOrPool.query(
    'UPDATE users SET squad_id = $1 WHERE id = $2 AND squad_id IS NULL RETURNING id',
    [squadId, userId],
  );
  return rows.length === 1;
};

const findUserSquadId = async (userId) => {
  const { rows } = await db.query('SELECT squad_id FROM users WHERE id = $1', [userId]);
  return rows[0] ? rows[0].squad_id : null;
};

module.exports = {
  insertSquad,
  findByInviteCode,
  findById,
  listMembers,
  scoreForSquad,
  setUserSquadIfNone,
  findUserSquadId,
};
