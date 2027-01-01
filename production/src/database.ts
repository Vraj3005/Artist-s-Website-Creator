import { Pool, type PoolClient } from "pg";
import { z } from "zod";
const local = z.object({
  PGHOST: z.string().regex(/^(localhost|127\.0\.0\.1|\/.+)$/),
  PGUSER: z.string().min(1),
  PGDATABASE: z.string().min(1),
  PGPORT: z.coerce.number().int().positive().max(65535).default(5432),
});
export function configuration(env: Record<string, string | undefined>) {
  const c = local.safeParse(env);
  if (!c.success)
    throw new Error(
      "Configure a local PostgreSQL host, port, user and database",
    );
  return c.data;
}
export function connect(testSchema?: string) {
  if (testSchema !== undefined && !/^trial_[a-f0-9]{32}$/.test(testSchema))
    throw Error("Invalid test schema");
  const c = configuration(process.env);
  const db = new Pool({
    options: testSchema ? "-c search_path=" + testSchema : undefined,
    host: c.PGHOST,
    port: c.PGPORT,
    user: c.PGUSER,
    database: c.PGDATABASE,
    max: 6,
    connectionTimeoutMillis: 3000,
    statement_timeout: 5000,
    idle_in_transaction_session_timeout: 10000,
  });
  db.on("error", () => record("connection-error"));
  return db;
}
let pool: Pool | undefined;
export const database = () => (pool ??= connect());
export function record(
  event:
    | "connection-error"
    | "migration-error"
    | "unavailable"
    | "operation-error",
) {
  const reference = crypto.randomUUID();
  console.error(
    JSON.stringify({ event, reference, time: new Date().toISOString() }),
  );
  return reference;
}
export async function transaction<T>(
  db: Pool,
  fn: (c: PoolClient) => Promise<T>,
) {
  const c = await db.connect();
  let discard = false;
  try {
    await c.query("BEGIN");
    const value = await fn(c);
    await c.query("COMMIT");
    return value;
  } catch (error) {
    try {
      await c.query("ROLLBACK");
    } catch {
      discard = true;
    }
    throw error;
  } finally {
    c.release(discard);
  }
}
