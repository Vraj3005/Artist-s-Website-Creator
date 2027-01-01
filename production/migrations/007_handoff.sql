CREATE TABLE entry_notes (
 flow uuid PRIMARY KEY,
 browser bytea NOT NULL UNIQUE,
 brief text NOT NULL CHECK(length(brief)<=320),
 reference smallint CHECK(reference BETWEEN 0 AND 11),
 expires timestamptz NOT NULL DEFAULT clock_timestamp()+interval '5 minutes'
);
CREATE INDEX entry_notes_expiry ON entry_notes(expires);
