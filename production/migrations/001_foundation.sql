-- Durable outbox. Payloads contain opaque subject references only.
CREATE TABLE jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK(kind IN ('media','release')),
  subject uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  available_at timestamptz NOT NULL DEFAULT now(),
  lease uuid,
  attempts integer NOT NULL DEFAULT 0 CHECK(attempts >= 0),
  finished_at timestamptz,
  UNIQUE (kind,subject)
);
CREATE INDEX ready_jobs ON jobs (available_at,id) WHERE finished_at IS NULL;
