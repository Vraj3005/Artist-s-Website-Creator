import { z } from "zod";
import { owned } from "./identity";
import { Conflict } from "./model";
import type { Session } from "./releases";
import { head } from "./portfolio";
export const preferences = z.strictObject({
  name: z.string().trim().max(100),
  bio: z.string().trim().max(1200),
  discipline: z.string().trim().max(80),
  goal: z.string().trim().max(100),
  brief: z.string().trim().max(320),
  reference: z.number().int().min(0).max(11).nullable(),
  route: z.enum(["Conversation", "Manual", "Blank", "Sample", "Illustrator"]),
  step: z.number().int().min(1).max(3),
});
export type Preferences = z.infer<typeof preferences>;
export function setup(
  { db, token, w }: Session,
  change?: { version: number; input: Preferences },
) {
  return owned(db, token, w, async (c) => {
    const old = (
      await c.query(
        "select version,preferences from artist_setup where workspace=$1",
        [w],
      )
    ).rows[0];
    const version: number = old?.version ?? 0;
    const started = (await head(c, w)) > 0;
    const current = old ? preferences.parse(old.preferences) : null;
    if (!change) return { started, version, current };
    if (started || change.version !== version) throw new Conflict();
    const p = preferences.parse(change.input);
    if (p.step > 1 && !p.name) throw new Conflict();
    const result = await c.query(
      "insert into artist_setup(workspace,version,preferences) values($1,$2,$3) on conflict(workspace) do update set version=excluded.version,preferences=excluded.preferences where artist_setup.version=$4",
      [w, version + 1, p, version],
    );
    if (!result.rowCount) throw new Conflict();
    // A revised setup supersedes any undecided first-draft preview.
    await c.query(
      "insert into decisions(workspace,proposal,result,rev) select workspace,id,'reject',0 from proposals where workspace=$1 and base=0 and expires>clock_timestamp() on conflict do nothing",
      [w],
    );
    return { started, version: version + 1, current: p };
  });
}
