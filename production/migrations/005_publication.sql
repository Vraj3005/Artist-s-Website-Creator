-- Owner reviews are separate from revisions. Expired or superseded reviews never become releases.
CREATE TABLE proposals (
 workspace uuid NOT NULL REFERENCES workspaces,
 id uuid NOT NULL,
 actor uuid NOT NULL REFERENCES artists,
 base integer NOT NULL CHECK(base>=0),
 live integer NOT NULL CHECK(live>=0),
 kind text NOT NULL CHECK(kind IN ('edit','publish')),
 request jsonb NOT NULL,
 candidate jsonb NOT NULL,
 expires timestamptz NOT NULL DEFAULT (clock_timestamp()+interval '10 minutes'),
 PRIMARY KEY(workspace,id)
);
CREATE TABLE decisions (
 workspace uuid NOT NULL,
 proposal uuid NOT NULL,
 result text NOT NULL CHECK(result IN ('reject','accept','publish')),
 rev integer NOT NULL CHECK(rev>=0),
 PRIMARY KEY(workspace,proposal),
 FOREIGN KEY(workspace,proposal) REFERENCES proposals
);
CREATE TABLE test_releases (
 workspace uuid NOT NULL,
 edition integer NOT NULL CHECK(edition>0),
 rev integer NOT NULL,
 proposal uuid NOT NULL,
 created timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(workspace,edition),
 UNIQUE(workspace,proposal),
 FOREIGN KEY(workspace,rev) REFERENCES revisions,
 FOREIGN KEY(workspace,proposal) REFERENCES decisions
);
CREATE TRIGGER fixed_proposal BEFORE UPDATE OR DELETE ON proposals FOR EACH ROW EXECUTE FUNCTION reject_change();
CREATE TRIGGER fixed_decision BEFORE UPDATE OR DELETE ON decisions FOR EACH ROW EXECUTE FUNCTION reject_change();
CREATE TRIGGER fixed_release BEFORE UPDATE OR DELETE ON test_releases FOR EACH ROW EXECUTE FUNCTION reject_change();
