CREATE TABLE IF NOT EXISTS demo_users (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, role TEXT NOT NULL CHECK(role IN ('admin','commercial')),
 salt TEXT NOT NULL, password_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS workspaces (
 id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES demo_users(id), expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS snapshots (
 id TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES demo_users(id), config TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS snapshots_workspace ON snapshots(workspace_id,user_id,created_at);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS login_limits (
 key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires_at INTEGER NOT NULL
);
INSERT OR IGNORE INTO demo_users (id,email,role,salt,password_hash) VALUES ('admin','admin@forjura.demo','admin','5003b5baaa27bed435b2dec30d313149','52c8d5b81f9ed96514dc7a93cd2ba28651028787a66a6c02d6f2befd357e2190');
INSERT OR IGNORE INTO demo_users (id,email,role,salt,password_hash) VALUES ('commercial','comercial@forjura.demo','commercial','6d1a270b2cd9b61295051f3a45e90852','43e9e5e61f4b401afe18dd6570a3c264e423f862d71a93a1ca4e2195e0ac9eed');
