import * as env from '$app/env/private';
import pg from 'pg';

let pool: pg.Pool | undefined;

export function db() {
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  if (!pool) {
    pool = new pg.Pool({
      connectionString: env.DATABASE_URL,
      connectionTimeoutMillis: 5000,
    });
    pool.on('error', () => console.error('An idle database connection failed'));
  }
  return pool;
}
