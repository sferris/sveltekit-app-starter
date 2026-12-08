import * as env from '$app/env/private';
import * as oidc from 'openid-client';

let configuration: Promise<oidc.Configuration> | undefined;

export function signInConfigured() {
  return Boolean(
    env.OIDC_PROVIDER &&
    env.OIDC_ISSUER &&
    env.OIDC_CLIENT_ID &&
    env.OIDC_CLIENT_SECRET &&
    env.ORIGIN &&
    env.DATABASE_URL,
  );
}

export function callbackUrl() {
  const origin = new URL(env.ORIGIN ?? '');
  if (
    origin.href !== origin.origin + '/' ||
    (origin.protocol !== 'https:' &&
      !(origin.protocol === 'http:' && origin.hostname === 'localhost'))
  ) {
    throw new Error(
      'Set ORIGIN to a public HTTPS origin or http://localhost for development',
    );
  }
  return new URL('/auth/callback', origin);
}

export function getOidcConfiguration() {
  if (!configuration) {
    const { OIDC_PROVIDER, OIDC_ISSUER, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET } =
      env;
    if (
      (OIDC_PROVIDER !== 'pocket-id' && OIDC_PROVIDER !== 'entra') ||
      !OIDC_ISSUER ||
      !OIDC_CLIENT_ID ||
      !OIDC_CLIENT_SECRET
    ) {
      throw new Error('Configure one OIDC provider');
    }
    const issuer = new URL(OIDC_ISSUER);
    if (
      issuer.protocol !== 'https:' ||
      issuer.username ||
      issuer.password ||
      issuer.search ||
      issuer.hash
    ) {
      throw new Error('Configure an HTTPS OIDC issuer');
    }
    if (
      OIDC_PROVIDER === 'entra' &&
      (issuer.hostname !== 'login.microsoftonline.com' ||
        !/^\/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\/v2\.0$/i.test(
          issuer.pathname,
        ))
    ) {
      throw new Error(
        'Entra requires a tenant-specific v2 issuer in the public cloud',
      );
    }

    const auth =
      OIDC_PROVIDER === 'entra'
        ? oidc.ClientSecretPost(OIDC_CLIENT_SECRET)
        : oidc.ClientSecretBasic(OIDC_CLIENT_SECRET);
    configuration = oidc
      .discovery(issuer, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, auth, {
        execute: [oidc.enableNonRepudiationChecks],
      })
      .catch((error: unknown) => {
        configuration = undefined;
        throw error;
      });
  }
  return configuration;
}
