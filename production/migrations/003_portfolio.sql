-- One portfolio root per workspace in this milestone.
CREATE TABLE portfolios (
 workspace uuid PRIMARY KEY REFERENCES workspaces,
 head integer
);
CREATE TABLE originals (
 workspace uuid NOT NULL REFERENCES portfolios,
 artwork uuid NOT NULL,
 media uuid NOT NULL,
 asset text NOT NULL CHECK(asset IN ('tide','loam','reed')),
 withdrawn boolean NOT NULL DEFAULT false,
 PRIMARY KEY(workspace,artwork),
 UNIQUE(workspace,media)
);
CREATE TABLE fragments (
 workspace uuid NOT NULL REFERENCES portfolios,
 id uuid NOT NULL DEFAULT gen_random_uuid(),
 kind text NOT NULL CHECK(kind IN ('profile','art','group','page')),
 body jsonb NOT NULL CHECK(jsonb_typeof(body)='object'),
 PRIMARY KEY(workspace,id)
);
CREATE TABLE revisions (
 workspace uuid NOT NULL REFERENCES portfolios,
 rev integer NOT NULL CHECK(rev>0),
 actor uuid NOT NULL REFERENCES artists,
 operation uuid NOT NULL,
 request jsonb NOT NULL,
 created timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(workspace,rev),
 UNIQUE(workspace,operation)
);
ALTER TABLE portfolios ADD FOREIGN KEY(workspace,head) REFERENCES revisions(workspace,rev);
CREATE TABLE revision_parts (
 workspace uuid NOT NULL,
 rev integer NOT NULL,
 position integer NOT NULL CHECK(position>=0),
 fragment uuid NOT NULL,
 PRIMARY KEY(workspace,rev,position),
 FOREIGN KEY(workspace,rev) REFERENCES revisions,
 FOREIGN KEY(workspace,fragment) REFERENCES fragments
);
CREATE FUNCTION reject_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Immutable record'; END $$;
CREATE TRIGGER fixed_parts BEFORE UPDATE OR DELETE ON revision_parts FOR EACH ROW EXECUTE FUNCTION reject_change();
CREATE TRIGGER fixed_fragments BEFORE UPDATE OR DELETE ON fragments FOR EACH ROW EXECUTE FUNCTION reject_change();
CREATE TRIGGER fixed_revisions BEFORE UPDATE OR DELETE ON revisions FOR EACH ROW EXECUTE FUNCTION reject_change();
