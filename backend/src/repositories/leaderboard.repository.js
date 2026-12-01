const db = require('../config/db');

// sinceDays null = allTime (tanpa filter tanggal). Peringkat dihitung dalam satu kueri.
const rankSquads = async ({ sinceDays, limit }) => {
  const { rows } = await db.query(
    `SELECT s.id AS squad_id, s.name AS squad_name,
            count(d.id)::int AS score,
            rank() OVER (ORDER BY count(d.id) DESC)::int AS rank
       FROM squads s
       LEFT JOIN users u ON u.squad_id = s.id
       LEFT JOIN detections d ON d.user_id = u.id
            AND ($1::int IS NULL OR d.created_at >= now() - ($1::int * interval '1 day'))
      GROUP BY s.id, s.name
      ORDER BY score DESC, s.name ASC, s.id ASC
      LIMIT $2`,
    [sinceDays, limit],
  );
  return rows.map((r) => ({
    rank: r.rank,
    squadId: r.squad_id,
    squadName: r.squad_name,
    score: r.score,
  }));
};

module.exports = { rankSquads };
