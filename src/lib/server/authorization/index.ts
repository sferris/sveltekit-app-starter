import { error, redirect } from '@sveltejs/kit';
import type { Principal } from '$lib/server/auth/session';
import { db } from '$lib/server/db';

export function requireUser(user: Principal | null): Principal {
  if (!user) redirect(303, '/');
  return user;
}

export async function hasPermission(
  user: Principal,
  resource: string,
  action: string,
) {
  const { rows } = await db().query<{ allowed: boolean }>(
    `SELECT EXISTS (
      SELECT 1
      FROM user_roles ur
      JOIN app_users u ON u.id = ur.user_id
      JOIN role_permissions rp ON rp.role_key = ur.role_key
      WHERE u.id = $1 AND NOT u.disabled AND rp.resource = $2 AND rp.action = $3
    ) AS allowed`,
    [user.id, resource, action],
  );
  return rows[0]?.allowed === true;
}

export async function requirePermission(
  user: Principal,
  resource: string,
  action: string,
) {
  if (!(await hasPermission(user, resource, action)))
    error(403, 'You do not have access to this operation.');
}
