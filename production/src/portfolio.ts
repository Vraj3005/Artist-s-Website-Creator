import type { Pool, PoolClient } from "pg";
import { owned } from "./identity";
import { id, revision, type Scope } from "./domain";
import {
  command,
  Conflict,
  documentModel,
  prepare,
  type Portfolio,
} from "./model";
import { z } from "zod";
export const envelope = z.strictObject({
  operation: id,
  base: revision,
  command,
});
export type Change = z.infer<typeof envelope>;
export async function head(c: PoolClient, w: string): Promise<number> {
  return (
    (await c.query("select head from portfolios where workspace=$1", [w]))
      .rows[0]?.head ?? 0
  );
}
export async function load(c: PoolClient, w: string, r: number) {
  const { rows } = await c.query(
    "select f.kind,f.body from revision_parts p join fragments f on f.workspace=p.workspace and f.id=p.fragment where p.workspace=$1 and p.rev=$2 order by p.position",
    [w, r],
  );
  const list = (kind: string) =>
    rows.filter((x) => x.kind === kind).map((x) => x.body);
  if (!rows.length) throw new Conflict();
  return documentModel.parse({
    profile: list("profile")[0],
    art: list("art"),
    groups: list("group"),
    pages: list("page"),
  });
}
export async function read(db: Pool, token: string, w: string, at?: number) {
  return owned(db, token, w, async (c) => {
    const current = await head(c, w);
    const r = at === undefined ? current : revision.parse(at);
    const { rows } = await c.query(
      "select artwork from originals where workspace=$1 and withdrawn",
      [w],
    );
    return {
      current,
      r,
      withdrawn: rows.map((x) => String(x.artwork)),
      draft: r ? await load(c, w, r) : null,
    };
  });
}
export async function replay(
  c: PoolClient,
  w: string,
  operation: string,
  request: object,
) {
  const row = (
    await c.query(
      "select rev,request=$3::jsonb as same from revisions where workspace=$1 and operation=$2",
      [w, operation, JSON.stringify(request)],
    )
  ).rows[0];
  if (row && !row.same) throw new Conflict();
  return row?.rev as number | undefined;
}
// Only called inside a locked owner transaction. Copy unchanged fragment references by position and value.
export async function append(
  c: PoolClient,
  scope: Scope,
  base: number,
  operation: string,
  request: object,
  next: Portfolio,
) {
  const w = scope.workspace;
  const m = documentModel.parse(next);
  if (base !== (await head(c, w))) throw new Conflict();
  if (!base) await c.query("insert into portfolios(workspace) values($1)", [w]);
  const originals = (
    await c.query("select * from originals where workspace=$1", [w])
  ).rows;
  for (const a of m.art) {
    const existing = originals.find((x) => x.artwork === a.id);
    if (existing) {
      if (existing.media !== a.media || existing.asset !== a.asset)
        throw new Conflict();
    } else
      await c.query(
        "insert into originals(workspace,artwork,media,asset) values($1,$2,$3,$4)",
        [w, a.id, a.media, a.asset],
      );
  }
  const rev = base + 1;
  await c.query(
    "insert into revisions(workspace,rev,actor,operation,request) values($1,$2,$3,$4,$5)",
    [w, rev, scope.actor, operation, request],
  );
  const parts = [
    { kind: "profile", body: m.profile },
    ...m.art.map((body) => ({ kind: "art", body })),
    ...m.groups.map((body) => ({ kind: "group", body })),
    ...m.pages.map((body) => ({ kind: "page", body })),
  ];
  await c.query(
    `WITH prior AS (
 SELECT f.id,f.kind,f.body FROM revision_parts p JOIN fragments f ON (f.workspace,f.id)=(p.workspace,p.fragment)
 WHERE p.workspace=$1 AND p.rev=$2
 ), chosen AS MATERIALIZED (
 SELECT (item.n-1)::int AS pos,item.obj->>'kind' AS kind,item.obj->'body' AS body,prior.id AS old,gen_random_uuid() AS fresh
 FROM jsonb_array_elements($4::jsonb) WITH ORDINALITY item(obj,n)
 LEFT JOIN prior ON prior.kind=item.obj->>'kind' AND prior.body=item.obj->'body'
 ), added AS (
 INSERT INTO fragments(workspace,id,kind,body) SELECT $1,fresh,kind,body FROM chosen WHERE old IS NULL RETURNING id
 )
 INSERT INTO revision_parts(workspace,rev,position,fragment)
 SELECT $1,$3,pos,coalesce(old,fresh) FROM chosen`,
    [w, base, rev, JSON.stringify(parts)],
  );
  await c.query("update portfolios set head=$2 where workspace=$1", [w, rev]);
  return rev;
}
export function save(db: Pool, token: string, w: string, input: Change) {
  const change = envelope.parse(input);
  return owned(db, token, w, async (c, scope) => {
    const { base, operation, command: cmd } = change;
    const prior = await replay(c, w, operation, change);
    if (prior) return prior;
    if ((await head(c, w)) !== base) throw new Conflict();
    const m = prepare(base ? await load(c, w, base) : null, cmd);
    if (cmd.type === "withdraw")
      await c.query(
        "update originals set withdrawn=true where workspace=$1 and artwork=$2",
        [w, cmd.art],
      );
    return append(c, scope, base, operation, change, m);
  });
}
