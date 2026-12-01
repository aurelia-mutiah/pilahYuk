const db = require('../config/db');

const findByEmail = async (email) => {
  const { rows } = await db.query(
    'SELECT id, name, email, password_hash, squad_id FROM users WHERE lower(email) = lower($1)',
    [email],
  );
  return rows[0] || null;
};

const findById = async (id) => {
  const { rows } = await db.query(
    'SELECT id, name, email, squad_id FROM users WHERE id = $1',
    [id],
  );
  return rows[0] || null;
};

const create = async ({ name, email, passwordHash }) => {
  const { rows } = await db.query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, lower($2), $3) RETURNING id',
    [name, email, passwordHash],
  );
  return rows[0];
};

module.exports = { findByEmail, findById, create };
