import { isDeepStrictEqual } from "node:util";
import { z } from "zod";
import type { Pool, PoolClient } from "pg";
import { id } from "./domain";
import { owned } from "./identity";
import { load, head, append } from "./portfolio";
import {
  prepare,
  documentModel,
  Conflict,
  sections,
  type Portfolio,
} from "./model";
import {
  NoChange,
  Clarify,
  understand,
  requestSchema,
  type Request,
  type Intent,
} from "./brief";

export type Session = { db: Pool; token: string; w: string };
function within<T>(
  { db, token, w }: Session,
  work: Parameters<typeof owned<T>>[3],
) {
  return owned(db, token, w, work);
}
async function current(c: PoolClient, w: string) {
  const row = (
    await c.query(
      "SELECT edition,rev FROM test_releases WHERE workspace=$1 ORDER BY edition DESC LIMIT 1",
      [w],
    )
  ).rows[0];
  const { rows } = await c.query(
    "select artwork from originals where workspace=$1 and withdrawn",
    [w],
  );
  return {
    base: await head(c, w),
    live: Number(row?.edition ?? 0),
    published: Number(row?.rev ?? 0),
    withdrawn: rows.map((x) => String(x.artwork)),
  };
}
// Never allow an old revision to restore a withdrawn work. Unplaced metadata stays in Work.
function audience(model: Portfolio, denied: string[]): Portfolio {
  const m = structuredClone(model);
  const used = new Set<string>();
  for (const s of sections(m)) {
    s.placements = s.placements.filter((item) => !denied.includes(item.art));
    s.placements.forEach((item) => used.add(item.art));
  }
  m.art = m.art.filter((item) => used.has(item.id));
  m.groups = [];
  return m;
}
export function workspace(session: Session) {
  return within(session, async (c, { workspace: w }) => {
    const state = await current(c, w);
    const draft = state.base ? await load(c, w, state.base) : null;
    const released = state.live
      ? audience(await load(c, w, state.published), state.withdrawn)
      : null;
    const { rows } = await c.query<{ id: string }>(
      "select p.id from proposals p left join decisions d on d.workspace=p.workspace and d.proposal=p.id where p.workspace=$1 and p.base=$2 and p.live=$3 and p.expires>clock_timestamp() and d.result is null order by p.expires desc limit 10",
      [w, state.base, state.live],
    );
    return { ...state, draft, released, pending: rows.map((row) => row.id) };
  });
}
export type Studio = Awaited<ReturnType<typeof workspace>>;
type Candidate = { intent: Intent; document: Portfolio };
export type Review = Candidate & {
  operation: string;
  base: number;
  live: number;
};
async function target(
  c: PoolClient,
  w: string,
  request: Request,
  state: Awaited<ReturnType<typeof current>>,
): Promise<Candidate> {
  const m = state.base ? await load(c, w, state.base) : null;
  const intent = understand(request, m);
  if (intent.type === "start" && intent.setupVersion !== undefined) {
    const result = await c.query(
      "select 1 from artist_setup where workspace=$1 and version=$2",
      [w, intent.setupVersion],
    );
    if (!result.rowCount) throw new Conflict();
  }
  if (intent.type === "publish") {
    if (!m) throw new Conflict();
    return { intent, document: audience(m, state.withdrawn) };
  }
  if (intent.type === "restore") {
    if (!m || intent.target >= state.base) throw new Conflict();
    const older = await load(c, w, intent.target);
    // Preserve the library and independent rights, even if undo removes a placement.
    const existing = new Set(older.art.map((a) => a.id));
    older.art.push(...m.art.filter((a) => !existing.has(a.id)));
    if (isDeepStrictEqual(m, older)) throw new NoChange();
    return { intent, document: documentModel.parse(older) };
  }
  if (intent.type === "add" && m?.art.some((a) => a.asset === intent.asset))
    throw new Clarify();
  if ("art" in intent && state.withdrawn.includes(intent.art))
    throw new Conflict();
  if (intent.type === "framing") {
    const list = m?.pages
      .flatMap((p) => p.sections)
      .find((s) =>
        s.placements.some((x) => x.id === intent.placement),
      )?.placements;
    const target = list?.find((x) => x.id === intent.placement);
    if (!target || state.withdrawn.includes(target.art)) throw new Conflict();
  }
  const document = prepare(m, intent);
  if (intent.type !== "withdraw" && isDeepStrictEqual(m, document))
    throw new NoChange();
  return { intent, document };
}
async function proposal(c: PoolClient, w: string, key: string, actor: string) {
  return (
    await c.query(
      `select p.*,d.result,d.rev,p.expires>clock_timestamp() as valid
 from proposals p left join decisions d on p.workspace=d.workspace and p.id=d.proposal
 where p.workspace=$1 and p.id=$2 and p.actor=$3`,
      [w, key, actor],
    )
  ).rows[0];
}
function exact(
  p: { base: number; live: number },
  s: { base: number; live: number },
) {
  if (p.base !== s.base || p.live !== s.live) throw new Conflict();
}
function unpack(row: {
  candidate: Candidate;
  base: number;
  live: number;
  id: string;
}): Review {
  return {
    ...row.candidate,
    document: documentModel.parse(row.candidate.document),
    base: row.base,
    live: row.live,
    operation: row.id,
  };
}
export function review(session: Session, input: Request | string) {
  return within(session, async (c, { workspace: w, actor }) => {
    const request =
      typeof input === "string" ? null : requestSchema.parse(input);
    const key = request?.operation ?? id.parse(input);
    const state = await current(c, w);
    const prior = await proposal(c, w, key, actor);
    if (prior) {
      exact(prior, state);
      if (
        prior.result ||
        !prior.valid ||
        (request &&
          !isDeepStrictEqual(
            prior.request,
            JSON.parse(JSON.stringify(request)),
          ))
      )
        throw new Conflict();
      return unpack(prior);
    }
    if (!request) throw new Conflict();
    exact(request, state);
    const candidate = await target(c, w, request, state);
    await c.query(
      "insert into proposals(workspace,id,actor,base,live,kind,request,candidate) values($1,$2,$3,$4,$5,$6,$7,$8)",
      [
        w,
        key,
        actor,
        state.base,
        state.live,
        candidate.intent.type === "publish" ? "publish" : "edit",
        request,
        candidate,
      ],
    );
    return { ...candidate, operation: key, base: state.base, live: state.live };
  });
}
export const decision = z.enum(["accept", "reject", "publish"]);
export type Decision = z.infer<typeof decision>;
export function decide(session: Session, key: string, action: Decision) {
  return within(session, async (c, scope) => {
    const w = scope.workspace;
    decision.parse(action);
    const row = await proposal(c, w, id.parse(key), scope.actor);
    if (!row) throw new Conflict();
    if (row.result) {
      if (row.result !== action) throw new Conflict();
      return Number(row.rev);
    }
    const state = await current(c, w);
    exact(row, state);
    if (!row.valid) throw new Conflict();
    const candidate = unpack(row);
    let rev = state.base;
    if (action === "accept") {
      if (row.kind !== "edit" || candidate.intent.type === "publish")
        throw new Conflict();
      if (candidate.intent.type === "withdraw") {
        const touched = await c.query(
          "update originals set withdrawn=true where workspace=$1 and artwork=$2 and not withdrawn",
          [w, candidate.intent.art],
        );
        if (touched.rowCount !== 1) throw new Conflict();
      }
      rev = await append(
        c,
        scope,
        state.base,
        key,
        { proposal: key, intent: candidate.intent },
        candidate.document,
      );
    }
    if (action === "publish") {
      if (
        row.kind !== "publish" ||
        candidate.intent.type !== "publish" ||
        !isDeepStrictEqual(
          candidate.document,
          audience(await load(c, w, rev), state.withdrawn),
        )
      )
        throw new Conflict();
    }
    const recorded = await c.query(
      "insert into decisions(workspace,proposal,result,rev) select workspace,id,$3,$4 from proposals where workspace=$1 and id=$2 and expires>clock_timestamp()",
      [w, key, action, rev],
    );
    if (!recorded.rowCount) throw new Conflict();
    if (action === "publish")
      await c.query(
        "insert into test_releases(workspace,edition,rev,proposal) values($1,$2,$3,$4)",
        [w, state.live + 1, rev, key],
      );
    return rev;
  });
}
