# Project guidance

Read [README.md](README.md) and [architecture](docs/architecture.md). For a new project or foundational redesign, follow the [bootstrap skill](.agents/skills/sveltekit-application-bootstrap/SKILL.md).

- Group routes by domain. Put each protected loader and action's permission checks next to the owning route.
- Place data access in `src/lib/server`. Use native loaders and actions with parameterized SQL. Keep browser responses limited to authorized fields.
- Use table grants for page, action, and attribute access. Keep OIDC secrets, claim payloads, and session tokens private.
- Append numbered migrations. Use a separate migration identity and grant the runtime role only the privileges it needs.
- Prefer local shadcn-svelte components and the existing Tailwind tokens. Preserve keyboard interaction, focus indicators, and accessible names.
- Verify changes with `make check`, `make lint`, `make test`, and `make build`. Report which behavior requires configured services to verify.
