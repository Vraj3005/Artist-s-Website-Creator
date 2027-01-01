import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import type { Pool } from "pg";
import { transaction } from "./database";
export async function migrate(db: Pool) {
  const files = (await readdir("migrations"))
    .filter((n) => /^\d{3}_[a-z_]+\.sql$/.test(n))
    .sort();
  const steps = await Promise.all(
    files.map(async (name, i) => {
      if (!name.startsWith(String(i + 1).padStart(3, "0") + "_"))
        throw Error("Migration sequence");
      const sql = await readFile("migrations/" + name, "utf8");
      return {
        name,
        sql,
        digest: createHash("sha256").update(sql).digest("hex"),
      };
    }),
  );
  return transaction(db, async (c) => {
    await c.query("select pg_advisory_xact_lock(120001)");
    await c.query(
      "create table if not exists migrations(name text primary key, digest text not null, installed timestamptz not null default now())",
    );
    const { rows } = await c.query(
      "select name,digest from migrations order by name",
    );
    if (
      rows.some(
        (x, i) => x.name !== steps[i]?.name || x.digest !== steps[i]?.digest,
      )
    )
      throw Error("Migration history differs");
    for (const step of steps.slice(rows.length)) {
      await c.query(step.sql);
      await c.query("insert into migrations(name,digest) values ($1,$2)", [
        step.name,
        step.digest,
      ]);
    }
    return steps.length - rows.length;
  });
}
