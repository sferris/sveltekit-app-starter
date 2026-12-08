# SvelteKit application starter

A Svelte 5 and TypeScript starter with the SvelteKit Node adapter, PostgreSQL through `pg`, and a shadcn-svelte-compatible Tailwind 4 setup. The example at `/workspace/settings` shows how to gate a page, an action, and a single field using database grants. SvelteKit server loaders and form actions call the database through server-only modules.

## Start locally

Requires Node 22.17+ on the Node 22 line, or Node 24+, plus npm and Make. Authenticated pages also require a dedicated PostgreSQL 15+ database, the `psql` client for setup scripts, and an OIDC app registration.

```sh
unzip sveltekit-app-starter.zip
cd sveltekit-app-starter
git init
make init
make dev
```

Open [http://localhost:5173](http://localhost:5173). The public home page works immediately. `make init` installs the lockfile and copies [.env.example](.env.example) to `.env` when needed.

## Enable sign-in and the settings page

1. Provision a dedicated database with a migration owner and a separate, non-owner runtime login. Configure `MIGRATION_DATABASE_URL` for the owner and `DATABASE_URL` for the runtime login in `.env`. Run `make migrate`.
2. Connect `psql` to that database as the migration owner. The examples below assume you configured a libpq service called `starter_owner` and named the runtime role `starter_runtime`. Use your actual service and role names. Keep passwords in your credential store or a protected password file.

   ```sh
   psql 'service=starter_owner' -v ON_ERROR_STOP=1 -v runtime_role=starter_runtime -f db/seeds/runtime-grants.sql
   psql 'service=starter_owner' -v ON_ERROR_STOP=1 -f db/seeds/example-roles.sql
   ```

3. Register a confidential web client with **one** OIDC provider. Use the exact callback `http://localhost:5173/auth/callback` for local development and `https://your-app.example/auth/callback` behind production TLS. Set `ORIGIN` to the corresponding scheme, host, and port. Fill in `OIDC_PROVIDER`, `OIDC_ISSUER`, `OIDC_CLIENT_ID`, and `OIDC_CLIENT_SECRET` and restart Vite.
   - **Pocket ID** uses `OIDC_PROVIDER=pocket-id`, your Pocket ID HTTPS issuer, and `client_secret_basic`.
   - **Microsoft Entra ID** uses `OIDC_PROVIDER=entra`, a single-tenant Web app registration in the public cloud, issuer `https://login.microsoftonline.com/<tenant-uuid>/v2.0`, and the client secret value. The server uses `client_secret_post`. See the [Entra authorization code documentation](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow).
4. Sign in once to create your local user record. The settings page returns 403 until a role is assigned. As migration owner, identify the local user by the verified issuer and subject and obtain its `app_users.id`. Assign an example role using that UUID.

   ```sh
   psql 'service=starter_owner' -v ON_ERROR_STOP=1 \
     -v user_id=YOUR_LOCAL_USER_UUID -v role_key=settings-editor \
     -f db/seeds/assign-example-role.sql
   ```

   Reload `/workspace/settings`. The viewer role sees the workspace title. The editor role can also read and save the internal note. Grants are queried on each request, so granting or removing a role takes effect on the next request.

## Development and deployment

| Target                       | Purpose                                                                            |
| ---------------------------- | ---------------------------------------------------------------------------------- |
| `make init` / `make install` | Set up the checkout or reinstall locked dependencies                               |
| `make dev`                   | Run Vite locally                                                                   |
| `make check`                 | Run Svelte and TypeScript diagnostics                                              |
| `make lint` / `make format`  | Check or apply Prettier formatting                                                 |
| `make test`                  | Run the Node unit tests                                                            |
| `make migrate`               | Apply pending numbered migrations with the migration owner                         |
| `make build`                 | Produce the adapter-node build                                                     |
| `make container`             | Build the OCI image with Podman. Override with `CONTAINER_ENGINE=docker` if needed |
| `make clean`                 | Remove generated build and SvelteKit files                                         |

After `make build`, `npm start` loads local environment settings and starts the Node build. For the container, pass runtime variables through your platform’s environment or secret injection and keep `MIGRATION_DATABASE_URL` out of the deployed app. The image listens on port 3000 and runs as a non-root user. For a local production-build smoke test without OIDC, run `podman run --rm -p 127.0.0.1:3000:3000 -e ORIGIN=http://localhost:3000 sveltekit-app-starter:local`. The database and IdP must be reachable from the container for configured sign-in. A production reverse proxy should terminate TLS and preserve the external origin. See the [Node adapter environment settings](https://svelte.dev/docs/kit/adapter-node#Environment-variables).

[Architecture](docs/architecture.md) describes authorization, migration behavior, and the work left for production. Use [AGENTS.md](AGENTS.md) and the [bootstrap skill](.agents/skills/sveltekit-application-bootstrap/SKILL.md) when adapting the starter. The Tailwind theme, component aliases, and local Button are ready for extending through the [shadcn-svelte CLI](https://shadcn-svelte.com/docs/installation/sveltekit).
