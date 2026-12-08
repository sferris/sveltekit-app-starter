# Architecture

## Routes and data

- `src/routes/(public)` owns the home page and sign-in/sign-out form actions.
- `src/routes/(app)/workspace/settings` owns the settings page, its grant declarations, and its form actions.
- `src/routes/auth/callback` is the protocol callback.
- `src/lib/server` owns the PostgreSQL pool, identity/session handling, permission checks, and query modules. `hooks.server.ts` resolves the session into `event.locals`.

A server loader reads the user from locals, checks its page grant, and asks a server query module for the authorized projection. A form action checks its own page, operation, and field grants before parsing the allowlisted input and calling a parameterized write. The app layout provides navigation. Each protected child owns its checks because layout loads and form actions can run independently. For consistency across multiple writes or permission checks that must be atomic with a mutation, design the transaction boundary in the server operation.

## Identity and grants

OIDC uses authorization code with PKCE, state, and nonce. The library validates and verifies the ID token. Local accounts are keyed by issuer and subject. The starter stores a hash of a random session token with a one-hour expiry. The browser receives a session cookie and the app discards provider tokens and raw claims. Sign-out revokes the local session. The provider may retain a separate single sign-on session.

Postgres tables link users to roles and roles to stable resource/action pairs. New users receive zero roles. The example settings action requires page view, resource update, and field read/write. A viewer query selects the public title only. Field grants should also cover search, exports, and other projections as the application grows.

## Migrations

`make migrate` connects through `MIGRATION_DATABASE_URL` and applies pending numbered SQL files in one transaction. The advisory lock serializes migration runners and the recorded names and SHA-256 checksums must match an unchanged prefix of the migration directory. Keep filenames zero-padded and append new files, preserving reviewed migration contents and line endings. Use transactional statements and omit explicit transaction control within files. The app and build never run migrations. Keep role assignments and deployment-specific grants separate from schema changes.

## Production scope

The starter uses manually assigned local roles. Provider group mapping, an administration UI, provider logout, audit trails, and automatic expired-session cleanup are unimplemented. Decide who can enter the identity provider app and who can assign roles. Schedule cleanup of expired `app_sessions` rows and define user disablement, session revocation, credential rotation, database TLS, backups, and proxy limits for the deployment. Review those choices and test the real provider callback, database migrations/grants, and negative authorization cases before rollout.
