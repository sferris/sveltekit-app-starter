CREATE TABLE app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issuer text NOT NULL,
  subject text NOT NULL,
  disabled boolean NOT NULL DEFAULT false,
  UNIQUE (issuer, subject)
);

CREATE TABLE app_sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES app_users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE INDEX app_sessions_expiry_idx ON app_sessions (expires_at);

CREATE TABLE roles (
  key text PRIMARY KEY
);

CREATE TABLE permissions (
  resource text NOT NULL,
  action text NOT NULL,
  PRIMARY KEY (resource, action)
);

CREATE TABLE user_roles (
  user_id uuid REFERENCES app_users ON DELETE CASCADE,
  role_key text REFERENCES roles ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_key)
);

CREATE TABLE role_permissions (
  role_key text REFERENCES roles ON DELETE CASCADE,
  resource text NOT NULL,
  action text NOT NULL,
  PRIMARY KEY (role_key, resource, action),
  FOREIGN KEY (resource, action) REFERENCES permissions ON DELETE CASCADE
);

CREATE TABLE workspace_settings (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  title text NOT NULL,
  internal_note text NOT NULL CHECK (char_length(internal_note) <= 500)
);

INSERT INTO workspace_settings (title, internal_note) VALUES ('My workspace', '');
INSERT INTO permissions (resource, action) VALUES
  ('page:workspace.settings', 'view'),
  ('workspace.settings', 'update'),
  ('field:workspace.settings.internal_note', 'read'),
  ('field:workspace.settings.internal_note', 'write');
