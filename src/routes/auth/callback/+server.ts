import { error, redirect } from '@sveltejs/kit';
import * as oidc from 'openid-client';
import { callbackUrl, getOidcConfiguration } from '$lib/server/auth/config';
import { createSession } from '$lib/server/auth/session';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ cookies, url, locals }) => {
  const path = '/auth/callback';
  const verifier = cookies.get('oidc_verifier');
  const state = cookies.get('oidc_state');
  const nonce = cookies.get('oidc_nonce');
  for (const name of ['oidc_verifier', 'oidc_state', 'oidc_nonce']) {
    cookies.delete(name, { path });
  }
  if (locals.user) redirect(303, '/workspace/settings');
  if (!verifier || !state || !nonce)
    error(400, 'Sign-in expired. Start again from the home page.');

  const callback = callbackUrl();
  const configuration = await getOidcConfiguration();
  callback.search = url.search;
  const claims = await oidc
    .authorizationCodeGrant(configuration, callback, {
      pkceCodeVerifier: verifier,
      expectedState: state,
      expectedNonce: nonce,
      idTokenExpected: true,
    })
    .then(
      (tokens) => tokens.claims(),
      () => error(400, 'Sign-in could not be verified.'),
    );
  if (!claims?.sub) error(400, 'The identity provider returned no subject.');
  const signedIn = await createSession(
    cookies,
    claims.iss,
    claims.sub,
    callback.protocol === 'https:',
  );
  if (!signedIn) error(403, 'This account is disabled.');
  redirect(303, '/workspace/settings');
};
