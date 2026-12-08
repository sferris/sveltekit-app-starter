import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { readSession, sessionCookie } from '$lib/server/auth/session';

export const handle: Handle = async ({ event, resolve }) => {
  const token = event.cookies.get(sessionCookie);
  event.locals.user = await readSession(token);
  if (token && !event.locals.user)
    event.cookies.delete(sessionCookie, { path: '/' });

  const route = event.route.id;
  if (
    route?.startsWith('/(app)') ||
    route?.startsWith('/auth/') ||
    route === '/(public)'
  ) {
    event.setHeaders({ 'cache-control': 'no-store' });
  }
  return resolve(event);
};

export const handleError: HandleServerError = ({ kind, event }) => {
  if (kind !== 'unknown') return;
  console.error('Request failed', event.route.id);
  return { message: 'The request could not be completed.' };
};
