import { randomBytes, randomUUID, createHash } from "node:crypto";
import { z } from "zod";
import { database, transaction } from "./database";
import { owned, home } from "./identity";
import { head } from "./portfolio";
const digest = (key: string) => createHash("sha256").update(key).digest();
export async function hold(brief: string, id?: number, old?: string) {
  const note = z.string().max(320).parse(brief);
  const reference = z.number().int().min(0).max(11).optional().parse(id);
  const key = randomBytes(32).toString("hex"),
    flow = randomUUID();
  await transaction(database(), async (c) => {
    await c.query("select pg_advisory_xact_lock(130007)");
    await c.query(
      "delete from entry_notes where expires<=clock_timestamp() or browser=$1",
      [digest(old ?? "")],
    );
    const row = await c.query(
      "insert into entry_notes(flow,browser,brief,reference) select $1,$2,$3,$4 where (select count(*) from entry_notes)<200",
      [flow, digest(key), note, reference],
    );
    if (!row.rowCount) throw Error();
  });
  return { key, flow };
}
export class Superseded extends Error {}
export async function invalidate(key: string) {
  await database().query("delete from entry_notes where browser=$1", [
    digest(key),
  ]);
}
export async function checkStart(
  key: string | undefined,
  flow: FormDataEntryValue | null,
) {
  if (!key && !flow) return null;
  if (!key || !z.uuid().safeParse(flow).success || typeof flow !== "string")
    throw new Superseded();
  const match = await database().query(
    "select 1 from entry_notes where browser=$1 and flow=$2 and expires>clock_timestamp()",
    [digest(key), flow],
  );
  if (!match.rowCount) throw new Superseded();
  return { key, flow };
}
export async function consume(
  { key, flow }: { key: string; flow: string },
  session: string,
) {
  const db = database();
  const spaces = (await home(db, session)).spaces.filter((x) => x.owner);
  if (spaces.length !== 1) throw new Superseded();
  const w = spaces[0].id;
  await owned(db, session, w, async (c) => {
    const note = (
      await c.query(
        "delete from entry_notes where browser=$1 and flow=$2 and expires>clock_timestamp() returning brief,reference",
        [digest(key), flow],
      )
    ).rows[0];
    if (!note) throw new Superseded();
    if (await head(c, w)) return;
    await c.query(
      "insert into artist_setup(workspace,version,preferences) values($1,1,$2) on conflict do nothing",
      [
        w,
        {
          name: "",
          bio: "",
          discipline: "Painting",
          goal: "Exhibit work",
          route: "Conversation",
          step: 1,
          brief: note.brief,
          reference: note.reference,
        },
      ],
    );
  });
}
