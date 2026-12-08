-- Optional. Apply as the migration owner in the dedicated starter database.
BEGIN;
INSERT INTO roles (key) VALUES ('settings-viewer'), ('settings-editor') ON CONFLICT DO NOTHING;
INSERT INTO role_permissions (role_key, resource, action) VALUES
  ('settings-viewer', 'page:workspace.settings', 'view'),
  ('settings-editor', 'page:workspace.settings', 'view'),
  ('settings-editor', 'workspace.settings', 'update'),
  ('settings-editor', 'field:workspace.settings.internal_note', 'read'),
  ('settings-editor', 'field:workspace.settings.internal_note', 'write')
ON CONFLICT DO NOTHING;
COMMIT;
