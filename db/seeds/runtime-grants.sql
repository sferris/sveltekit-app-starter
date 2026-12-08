-- Run with psql as migration owner. Pass -v runtime_role=starter_runtime.
BEGIN;
GRANT USAGE ON SCHEMA public TO :"runtime_role";
GRANT SELECT ON app_users, app_sessions, user_roles, role_permissions, workspace_settings TO :"runtime_role";
GRANT INSERT (issuer, subject) ON app_users TO :"runtime_role";
GRANT INSERT, DELETE ON app_sessions TO :"runtime_role";
GRANT UPDATE (internal_note) ON workspace_settings TO :"runtime_role";
COMMIT;
