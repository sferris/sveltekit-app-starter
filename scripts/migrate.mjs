import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import pg from 'pg';

const directory = new URL('../db/migrations/', import.meta.url);
const names = (await readdir(directory))
  .filter((name) => name.endsWith('.sql'))
  .sort();

async function migrate() {
  const connectionString = process.env.MIGRATION_DATABASE_URL;
  if (!connectionString)
    throw new Error('Set MIGRATION_DATABASE_URL before migrating');
  if (
    !names.length ||
    names.some((name) => !/^\d{3,}_[a-z0-9_]+\.sql$/.test(name))
  ) {
    throw new Error('Expected numbered SQL migrations');
  }
  const migrations = await Promise.all(
    names.map(async (name) => {
      const sql = await readFile(new URL(name, directory), 'utf8');
      return {
        name,
        sql,
        checksum: createHash('sha256').update(sql).digest('hex'),
      };
    }),
  );
  const connection = new pg.Client({
    connectionString,
    connectionTimeoutMillis: 5000,
  });
  try {
    await connection.connect();
    await connection.query('BEGIN');
    await connection.query(
      "SELECT pg_advisory_xact_lock(hashtext('sveltekit-app-starter:migrations'))",
    );
    await connection.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      name text PRIMARY KEY,
      checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);
    const { rows: applied } = await connection.query(
      'SELECT name, checksum FROM schema_migrations ORDER BY name',
    );
    for (const [index, row] of applied.entries()) {
      const migration = migrations[index];
      if (migration?.name !== row.name || migration.checksum !== row.checksum) {
        throw new Error(`Migration history differs at ${row.name}`);
      }
    }
    const pending = migrations.slice(applied.length);
    for (const { name, sql, checksum } of pending) {
      console.log(`Applying ${name}`);
      await connection.query(sql);
      await connection.query(
        'INSERT INTO schema_migrations (name, checksum) VALUES ($1, $2)',
        [name, checksum],
      );
    }
    await connection.query('COMMIT');
    console.log(`Applied ${pending.length} migration(s)`);
  } finally {
    await connection.end();
  }
}

try {
  await migrate();
} catch (error) {
  // Avoid printing connection strings or SQL details.
  console.error(
    'Migration failed:',
    error instanceof Error ? error.constructor.name : 'Unknown error',
  );
  if (
    error instanceof Error &&
    error.constructor === Error &&
    /^(Set MIGRATION_DATABASE_URL|Expected numbered SQL migrations|Migration history differs at)/.test(
      error.message,
    )
  ) {
    console.error(error.message);
  } else if (error && typeof error === 'object' && 'code' in error) {
    console.error('Error code:', error.code);
  }
  process.exitCode = 1;
}
