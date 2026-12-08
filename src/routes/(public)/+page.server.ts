import { fail, redirect } from '@sveltejs/kit';
import * as oidc from 'openid-client';
import {
  callbackUrl,
  getOidcConfiguration,
  signInConfigured,
} from '$lib/server/auth/config';
import { revokeSession } from '$lib/server/auth/session';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => ({
  signedIn: Boolean(locals.user),
  signInConfigured: signInConfigured(),
});

export const actions: Actions = {
  signIn: async ({ cookies, locals }) => {
    if (locals.user) redirect(303, '/workspace/settings');
    if (!signInConfigured())
      return fail(503, { message: 'Sign-in setup is incomplete.' });

    let target: URL;
    try {
      const callback = callbackUrl();
      const configuration = await getOidcConfiguration();
      const verifier = oidc.randomPKCECodeVerifier();
      const state = oidc.randomState();
      const nonce = oidc.randomNonce();
      target = oidc.buildAuthorizationUrl(configuration, {
        redirect_uri: callback.href,
        response_type: 'code',
        scope: 'openid',
        code_challenge_method: 'S256',
        code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
        state,
        nonce,
      });
      const options = {
        path: '/auth/callback',
        httpOnly: true,
        sameSite: 'lax' as const,
        secure: callback.protocol === 'https:',
        maxAge: 600,
      };
      cookies.set('oidc_verifier', verifier, options);
      cookies.set('oidc_state', state, options);
      cookies.set('oidc_nonce', nonce, options);
    } catch {
      return fail(503, {
        message: 'Could not start sign-in. Check the OIDC configuration.',
      });
    }

    redirect(303, target, { external: [target.origin] });
  },

  signOut: async ({ cookies }) => {
    await revokeSession(cookies);
    redirect(303, '/');
  },
};
