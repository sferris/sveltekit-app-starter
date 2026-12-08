---
name: sveltekit-application-bootstrap
description: Initialize a new SvelteKit application with hierarchical routes, PostgreSQL via pg, a single OIDC provider, table-driven authorization, and shadcn-svelte. Use for project bootstrap or foundational architecture decisions.
---

# Bootstrap a SvelteKit application

1. Confirm the application domains, route hierarchy, intended users, first authorized workflow, sensitive fields, provisioning and revocation requirements, and deployment environment. Choose one identity provider with the project owner before enabling authentication.
2. Start with Svelte 5, strict TypeScript, SvelteKit with adapter-node, PostgreSQL via `pg`, Tailwind and local shadcn-svelte components. If this starter is available, copy its structure and replace the workspace example with the first real vertical slice. Keep a dependency lockfile and inspect version compatibility before choosing tooling.
3. Configure one confidential OIDC authorization-code client. Use a library for discovery, token verification, PKCE, state and nonce. Key accounts by issuer and subject. Resolve expiring and revocable sessions in server hooks. Keep credentials, tokens, and raw claims out of client responses, logs, and the repository.
4. Define page, operation, and read/write attribute grants as stable resource/action pairs. Store them in Postgres and link them through roles. Start without default grants and document how authorized people receive the first role. Check access independently in each protected server entry point. Select and return only permitted fields. Allowlist submitted fields and authorize each one before writing.
5. Organize nested routes by domain and use route groups for shared layouts. Call server-only query or service modules from loaders and form actions. Use parameterized SQL and transaction boundaries appropriate to the operation. Introduce HTTP endpoints for named protocol or external integration needs.
6. Provide a fresh setup path with an env example, explicit numbered migrations, least-privilege runtime grants, a Makefile, and a runtime container. Keep migration credentials out of the app environment in deployment. Document provisioning, cleanup, and other unimplemented work honestly.
7. Run type and component checks, focused tests, and a production build. When configured services are available and integration testing is authorized, verify login/logout, duplicate migration runs, denial without grants, field omission, and rejected edits. Record what was tested and what remains.
