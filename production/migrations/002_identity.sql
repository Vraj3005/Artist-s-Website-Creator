CREATE TABLE artists (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 label text NOT NULL CHECK(length(trim(label)) BETWEEN 1 AND 100),
 disabled boolean NOT NULL DEFAULT false
);
CREATE TABLE identities (
 issuer text NOT NULL CHECK (issuer IN ('local','https://accounts.google.com')),
 subject text NOT NULL CHECK (length(subject)>0),
 artist uuid NOT NULL REFERENCES artists,
 PRIMARY KEY(issuer,subject)
);
CREATE TABLE workspaces (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner uuid NOT NULL REFERENCES artists,
 name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 100)
);
CREATE INDEX workspaces_owner ON workspaces(owner);
CREATE TABLE readers (
 workspace uuid NOT NULL REFERENCES workspaces,
 artist uuid NOT NULL REFERENCES artists,
 PRIMARY KEY(workspace,artist)
);
CREATE INDEX readers_artist ON readers(artist);
CREATE TABLE local_codes (
 digest bytea PRIMARY KEY,
 artist uuid NOT NULL REFERENCES artists,
 expires timestamptz NOT NULL DEFAULT (now()+interval '5 minutes')
);
CREATE TABLE sessions (
 digest bytea PRIMARY KEY,
 artist uuid NOT NULL REFERENCES artists,
 expires timestamptz NOT NULL DEFAULT (now()+interval '8 hours'),
 revoked boolean NOT NULL DEFAULT false
);
CREATE INDEX sessions_artist ON sessions(artist);
