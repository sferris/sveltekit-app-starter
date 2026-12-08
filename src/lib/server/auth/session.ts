import { createHash, randomBytes } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';
import { db } from '$lib/server/db';

export type Principal = { id: string };
export const sessionCookie = 'starter_session';
const maxAge = 60 * 60;

function tokenHash(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(
  cookies: Cookies,
  issuer: string,
  subject: string,
  secure: boolean,
) {
  const token = randomBytes(32).toString('base64url');
  await db().query(
    'INSERT INTO app_users (issuer, subject) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [issuer, subject],
  );
  const result = await db().query(
    `INSERT INTO app_sessions (token_hash, user_id, expires_at)
      SELECT $3, id, now() + $4 * interval '1 second'
      FROM app_users WHERE issuer = $1 AND subject = $2 AND NOT disabled`,
    [issuer, subject, tokenHash(token), maxAge],
  );
  if (result.rowCount !== 1) return false;
  cookies.set(sessionCookie, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure,
    maxAge,
  });
  return true;
}

export async function readSession(
  token: string | undefined,
): Promise<Principal | null> {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const { rows } = await db().query<Principal>(
    `SELECT u.id FROM app_sessions s JOIN app_users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now() AND NOT u.disabled`,
    [tokenHash(token)],
  );
  return rows[0] ?? null;
}

export async function revokeSession(cookies: Cookies) {
  const token = cookies.get(sessionCookie);
  if (token)
    await db().query('DELETE FROM app_sessions WHERE token_hash = $1', [
      tokenHash(token),
    ]);
  cookies.delete(sessionCookie, { path: '/' });
}
