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
export async function consume(
  key: string,
  flow: FormDataEntryValue | null,
  session?: string,
) {
  const db = database();
  const note = (
    await db.query(
      "delete from entry_notes where browser=$1 returning flow,brief,reference,expires>clock_timestamp() as valid",
      [digest(key)],
    )
  ).rows[0];
  if (!note?.valid || flow !== note.flow || !session) return;
  const spaces = (await home(db, session)).spaces.filter((x) => x.owner);
  if (spaces.length !== 1) return;
  const w = spaces[0].id;
  await owned(db, session, w, async (c) => {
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
