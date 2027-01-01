import { randomBytes, createHash } from "node:crypto";
import type { Pool } from "pg";
import { Denied } from "./identity";
import { transaction } from "./database";

export function preview() {
  const origin = process.env.SEDANI_PREVIEW_ORIGIN;
  return process.env.PGDATABASE === "sedani_preview" &&
    process.env.SEDANI_LOCAL_LOGIN === "enabled" &&
    origin &&
    /^https:\/\/[a-z0-9-]+\.sdpl\.online$/.test(origin)
    ? origin
    : null;
}
// Only creates a new, empty, synthetic workspace. Never selects an existing account.
export async function startSandbox(db: Pool) {
  if (!preview() || db.options.database !== "sedani_preview")
    throw new Denied();
  return transaction(db, async (c) => {
    await c.query("select pg_advisory_xact_lock(130002)");
    if (
      (await c.query("select count(*)::int as total from artists")).rows[0]
        .total >= 100
    )
      throw new Denied();
    const artist = (
      await c.query(
        "insert into artists(label) values('Guest artist') returning id",
      )
    ).rows[0].id;
    const w = (
      await c.query(
        "insert into workspaces(owner,name) values($1,'Guest studio') returning id",
        [artist],
      )
    ).rows[0].id;
    const token = randomBytes(32).toString("hex");
    await c.query("insert into sessions(digest,artist) values($1,$2)", [
      createHash("sha256").update(token).digest(),
      artist,
    ]);
    return { token, w };
  });
}
