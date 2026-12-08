import { defineEnvVars } from '@sveltejs/kit/env';

const optional = { schema: (value: string | undefined) => value || undefined };

export const variables = defineEnvVars({
  ORIGIN: optional,
  DATABASE_URL: optional,
  OIDC_PROVIDER: optional,
  OIDC_ISSUER: optional,
  OIDC_CLIENT_ID: optional,
  OIDC_CLIENT_SECRET: optional,
});
