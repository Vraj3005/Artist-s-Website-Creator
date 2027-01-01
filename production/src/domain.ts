import { z } from "zod";
import type { PoolClient } from "pg";
export const id = z.uuid();
export const revision = z.number().int().nonnegative();
export const job = z
  .object({ kind: z.enum(["media", "release"]), subject: id })
  .strict();
export type Scope = { workspace: string; actor: string };
export interface PrivateMedia {
  read(scope: Scope, mediaId: string): Promise<ReadableStream<Uint8Array>>;
}
export interface ProposalProvider {
  propose(scope: Scope, brief: string, base: number): Promise<unknown>;
}
export async function enqueue(c: PoolClient, input: z.infer<typeof job>) {
  const { kind, subject } = job.parse(input);
  await c.query(
    "INSERT INTO jobs(kind,subject) VALUES($1,$2) ON CONFLICT(kind,subject) DO NOTHING",
    [kind, subject],
  );
}
export async function claim(c: PoolClient) {
  return (
    await c.query(`UPDATE jobs SET lease=gen_random_uuid(), attempts=attempts+1,
 available_at=clock_timestamp()+interval '1 minute'
 WHERE id=(SELECT id FROM jobs WHERE finished_at IS NULL AND available_at<=clock_timestamp()
 ORDER BY available_at,id FOR UPDATE SKIP LOCKED LIMIT 1)
 RETURNING id,kind,subject,lease`)
  ).rows[0];
}
export async function complete(c: PoolClient, key: string, lease: string) {
  // Caller holds the transaction. Recheck the deadline after any row wait.
  await c.query("SELECT id FROM jobs WHERE id=$1 FOR UPDATE", [key]);
  return (
    (
      await c.query(
        "UPDATE jobs SET finished_at=clock_timestamp(),lease=NULL WHERE id=$1 AND lease=$2 AND available_at>clock_timestamp() AND finished_at IS NULL",
        [key, lease],
      )
    ).rowCount === 1
  );
}
