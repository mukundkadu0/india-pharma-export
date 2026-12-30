// Apply the files in migrations/ that the database has not run yet.
//   node scripts/migrate.mjs
// Uses DATABASE_URL, falling back to .env.local.
import { readFileSync, readdirSync } from 'node:fs';
import { Pool } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) process.loadEnvFile('.env.local');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();
try {
  await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())');
  const done = new Set((await client.query('SELECT name FROM schema_migrations')).rows.map((r) => r.name));
  for (const name of readdirSync('migrations').filter((f) => f.endsWith('.sql') && !done.has(f)).sort()) {
    // One transaction per file: a failing migration leaves nothing half applied.
    await client.query('BEGIN');
    try {
      await client.query(readFileSync(`migrations/${name}`, 'utf8'));
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
    console.log(`Applied ${name}`);
  }
  console.log('Database is up to date.');
} finally {
  client.release();
  await pool.end();
}
