CREATE TABLE artist_setup (
 workspace uuid PRIMARY KEY REFERENCES workspaces,
 version integer NOT NULL CHECK(version>0),
 preferences jsonb NOT NULL CHECK(jsonb_typeof(preferences)='object')
);
