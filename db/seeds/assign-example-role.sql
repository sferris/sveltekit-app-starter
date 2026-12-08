-- Run with psql as migration owner. Pass -v user_id=<verified-local-uuid>
-- and -v role_key=settings-viewer or settings-editor.
INSERT INTO user_roles (user_id, role_key)
VALUES (:'user_id'::uuid, :'role_key')
ON CONFLICT DO NOTHING;
