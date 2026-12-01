const fs = require('fs');
const path = require('path');
const { pool, query, withTransaction } = require('../src/config/db');

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

const run = async () => {
  await query(
    `create table if not exists schema_migrations (
       name text primary key,
       applied_at timestamptz not null default now()
     )`,
  );

  const { rows } = await query('select name from schema_migrations');
  const applied = new Set(rows.map((r) => r.name));

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  let count = 0;
  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    try {
      await withTransaction(async (client) => {
        await client.query(sql);
        await client.query('insert into schema_migrations (name) values ($1)', [file]);
      });
    } catch (err) {
      err.migrationFile = file;
      throw err;
    }
    console.log(`Diterapkan: ${file}`);
    count += 1;
  }

  if (count === 0) console.log('Tidak ada migrasi baru');
};

run()
  .then(async () => {
    await pool.end();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error(`Migrasi gagal${err.migrationFile ? ` pada ${err.migrationFile}` : ''}:`, err.code || '-', err.message);
    try {
      await pool.end();
    } catch {
      // abaikan
    }
    process.exit(1);
  });
