import { randomBytes, createHash } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { transaction } from "./database";
import { id, type Scope } from "./domain";
import { z } from "zod";

export class Denied extends Error {}
const random = () => randomBytes(32).toString("hex");
const digest = (value: string) => createHash("sha256").update(value).digest();
function localOnly() {
  if (process.env.SEDANI_LOCAL_LOGIN !== "enabled") throw new Denied();
}
// Local operator only. No registration or issuer selection endpoint.
export async function issue(
  db: Pool,
  alias: string,
  deliver?: (code: string) => Promise<void>,
) {
  localOnly();
  const label = z
    .string()
    .regex(/^[a-z]{2,28}$/)
    .parse(alias);
  return transaction(db, async (c) => {
    await c.query("select pg_advisory_xact_lock(hashtext($1))", [label]);
    let actor = (
      await c.query(
        "select artist from identities where issuer='local' and subject=$1",
        [label],
      )
    ).rows[0]?.artist;
    if (!actor) {
      actor = (
        await c.query("insert into artists(label) values($1) returning id", [
          label,
        ])
      ).rows[0].id;
      await c.query("insert into identities values('local',$1,$2)", [
        label,
        actor,
      ]);
      await c.query("insert into workspaces(owner,name) values($1,$2)", [
        actor,
        label + " studio",
      ]);
    }
    const code = random();
    await c.query("insert into local_codes(digest,artist) values($1,$2)", [
      digest(code),
      actor,
    ]);
    await deliver?.(code);
    return code;
  });
}
export async function login(db: Pool, code: string) {
  localOnly();
  if (!/^[a-f0-9]{64}$/.test(code)) throw new Denied();
  return transaction(db, async (c) => {
    const { rows } = await c.query(
      "delete from local_codes where digest=$1 returning artist, expires>clock_timestamp() as valid",
      [digest(code)],
    );
    if (!rows[0]?.valid) throw new Denied();
    const actor = rows[0].artist;
    const token = random();
    const result = await c.query(
      "insert into sessions(digest,artist) select $1,id from artists where id=$2 and not disabled",
      [digest(token), actor],
    );
    if (!result.rowCount) throw new Denied();
    return token;
  });
}
export async function logout(db: Pool, token: string) {
  await db.query("update sessions set revoked=true where digest=$1", [
    digest(token),
  ]);
}
async function authenticate(c: PoolClient, token: string) {
  localOnly();
  const { rows } = await c.query(
    "select a.id,a.label from sessions s join artists a on a.id=s.artist where s.digest=$1 and not s.revoked and not a.disabled for share of s,a",
    [digest(token)],
  );
  if (!rows.length) throw new Denied();
  return rows[0] as { id: string; label: string };
}
async function fresh(c: PoolClient, token: string) {
  if (
    !(
      await c.query(
        "select 1 from sessions where digest=$1 and expires>clock_timestamp()",
        [digest(token)],
      )
    ).rowCount
  )
    throw new Denied();
}
export function home(db: Pool, token: string) {
  return transaction(db, async (c) => {
    const user = await authenticate(c, token);
    const { rows } = await c.query<{
      id: string;
      name: string;
      owner: boolean;
    }>(
      "select id,name,owner=$1 as owner from workspaces where owner=$1 or id in (select workspace from readers where artist=$1) order by id",
      [user.id],
    );
    await fresh(c, token);
    return { user, spaces: rows };
  });
}
export function workspaceInfo(db: Pool, token: string, workspace: string) {
  return transaction(db, async (c) => {
    if (!id.safeParse(workspace).success) throw new Denied();
    const actor = (await authenticate(c, token)).id;
    const ws = (
      await c.query<{ name: string; owner: boolean }>(
        "select name,owner=$2 as owner from workspaces where id=$1 and (owner=$2 or exists(select 1 from readers where workspace=$1 and artist=$2)) for share",
        [workspace, actor],
      )
    ).rows[0];
    if (
      !ws ||
      (!ws.owner &&
        !(
          await c.query(
            "select 1 from readers where workspace=$1 and artist=$2 for share",
            [workspace, actor],
          )
        ).rowCount)
    )
      throw new Denied();
    await fresh(c, token);
    return ws;
  });
}
// Reader APIs return data only. Only owners may enter mutation callbacks.
export function owned<T>(
  db: Pool,
  token: string,
  workspace: string,
  work: (c: PoolClient, scope: Scope) => Promise<T>,
) {
  return transaction(db, async (c) => {
    if (!id.safeParse(workspace).success) throw new Denied();
    const actor = (await authenticate(c, token)).id;
    if (
      !(
        await c.query(
          "select id from workspaces where id=$1 and owner=$2 for update",
          [workspace, actor],
        )
      ).rowCount
    )
      throw new Denied();
    await fresh(c, token);
    const result = await work(c, { workspace, actor });
    await fresh(c, token);
    return result;
  });
}
export function rename(
  db: Pool,
  token: string,
  workspace: string,
  name: string,
) {
  return owned(db, token, workspace, async (c, scope) => {
    await c.query("update workspaces set name=$1 where id=$2 and owner=$3", [
      z.string().trim().min(1).max(100).parse(name),
      scope.workspace,
      scope.actor,
    ]);
  });
}
