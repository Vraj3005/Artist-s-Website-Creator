import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture";
import { migrate } from "../src/schema";
import { issue, login, home, logout, Denied } from "../src/identity";
import { workspace, review, decide, type Session } from "../src/releases";
import { NoChange, Clarify, type Request } from "../src/brief";
import { Conflict, type Command } from "../src/model";
process.env.SEDANI_LOCAL_LOGIN = "enabled";
const add = {
  type: "add",
  asset: "tide",
  meta: {
    title: "Tide",
    medium: "Ink",
    description: "Sea",
    credit: "Iris",
    alt: "Blue shore",
  },
} as const;
async function setup(t: TestContext) {
  const db = await fixture(t);
  await migrate(db);
  const token = await login(db, await issue(db, "iris"));
  const w = (await home(db, token)).spaces[0].id;
  const s: Session = { db, token, w };
  async function ask(input: Request["input"]) {
    const { base, live } = await workspace(s);
    return review(s, { operation: crypto.randomUUID(), base, live, input });
  }
  async function apply(manual: Command) {
    const p = await ask({ manual });
    await decide(s, p.operation, "accept");
    return p.document;
  }
  const first = await apply({ type: "start", name: "Iris" });
  const section = first.pages[0].sections[0].id;
  const release = () => ask({ text: "Publish my website" });
  return { s, ask, apply, section, release };
}
test("manual and chat share exact reviewed candidates, interrupted handoff, rejection and replay", async (t) => {
  const { s, ask, apply, section, release } = await setup(t);
  const q = {
    operation: crypto.randomUUID(),
    base: 1,
    live: 0,
    input: { manual: add },
  };
  const one = await review(s, q);
  assert.deepEqual(one, await review(s, q));
  assert.deepEqual(one, await review(s, one.operation));
  assert.deepEqual((await workspace(s)).pending, [q.operation]);
  await assert.rejects(
    review(s, { ...q, input: { text: "make it darker" } }),
    Conflict,
  );
  await assert.rejects(decide(s, one.operation, "publish"), Conflict);
  assert.deepEqual(
    await Promise.all([
      decide(s, one.operation, "accept"),
      decide(s, one.operation, "accept"),
    ]),
    [2, 2],
  );
  assert.deepEqual((await workspace(s)).draft, one.document);
  const place = await ask({ text: "Place Tide here", section });
  await decide(s, place.operation, "accept");
  const before = await workspace(s);
  assert.deepEqual(before.draft, place.document);
  assert.equal(before.live, 0);
  const rejected = await ask({ text: "Make it darker" });
  await decide(s, rejected.operation, "reject");
  await assert.rejects(decide(s, rejected.operation, "accept"), Conflict);
  assert.deepEqual(await workspace(s), before);
  await assert.rejects(
    ask({ text: "make it darker and publish my website" }),
    Clarify,
  );
  const pub = await release();
  await assert.rejects(decide(s, pub.operation, "accept"), Conflict);
  await apply({ type: "style", style: "night" });
  await assert.rejects(decide(s, pub.operation, "publish"), Conflict);
  assert.equal((await workspace(s)).live, 0);
});
test("exclusive activation, immutable history, undo, withdrawal over release and restore", async (t) => {
  const { s, ask, apply, section, release } = await setup(t);
  const art = (await apply(add)).art[0].id;
  await apply({ type: "place", section, art });
  const pending = await Promise.all([release(), release()]);
  const results = await Promise.allSettled(
    pending.map((p) => decide(s, p.operation, "publish")),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  const winner = pending[results.findIndex((r) => r.status === "fulfilled")];
  assert.equal(await decide(s, winner.operation, "publish"), 3);
  assert.equal((await workspace(s)).live, 1);
  assert.deepEqual((await workspace(s)).released, winner.document);
  await assert.rejects(
    s.db.query("update test_releases set rev=1"),
    /Immutable/,
  );
  await apply({ type: "style", style: "night" });
  const undo = await ask({ text: "undo my last change" });
  await decide(s, undo.operation, "accept");
  assert.equal((await workspace(s)).draft?.profile.style, "paper");
  const earlier = await release();
  await apply({ type: "withdraw", art });
  await assert.rejects(decide(s, earlier.operation, "publish"), Conflict);
  assert.deepEqual((await workspace(s)).released?.art, []);
  await assert.rejects(ask({ text: "Undo my last change" }), NoChange);
  await apply({ type: "style", style: "night" });
  const restore = await ask({ manual: { type: "restore", target: 3 } });
  await decide(s, restore.operation, "accept");
  const restricted = await release();
  assert.equal(restricted.document.art.length, 0);
  assert.equal(restricted.document.pages[0].sections[0].placements.length, 0);
  await decide(s, restricted.operation, "publish");
  const final = await workspace(s);
  assert.equal(final.draft?.art[0].id, art);
  assert.deepEqual(final.released, restricted.document);
});
test("foreign owner, expired approval, failed activation and session revocation", async (t) => {
  const { s, release } = await setup(t);
  const other = { ...s, token: await login(s.db, await issue(s.db, "mira")) };
  const p = await release();
  await assert.rejects(review(other, p.operation), Denied);
  await assert.rejects(decide(other, p.operation, "publish"), Denied);
  await s.db.query(
    "alter table test_releases add constraint simulated_failure check(false)",
  );
  await assert.rejects(decide(s, p.operation, "publish"), /simulated_failure/);
  assert.deepEqual((await workspace(s)).pending, [p.operation]);
  await s.db.query(
    "alter table test_releases drop constraint simulated_failure",
  );
  await decide(s, p.operation, "publish");
  const q = await release();
  await s.db.query(
    "alter table proposals alter column expires set default now()-interval '1 second'",
  );
  const old = await release();
  await assert.rejects(decide(s, old.operation, "publish"), Conflict);
  await logout(s.db, s.token);
  await assert.rejects(decide(s, q.operation, "publish"), Denied);
  assert.equal(
    (await s.db.query("select count(*) from test_releases")).rows[0].count,
    "1",
  );
});
test("conversation intake and removal of a single placement preserve the other crop", async (t) => {
  const { s, ask, apply, section } = await setup(t);
  const upload = await ask({ text: "Add Tide to Work" });
  await decide(s, upload.operation, "accept");
  const art = upload.document.art[0].id;
  const first = await apply({ type: "place", art, section });
  const placement = first.pages[0].sections[0].placements[0].id;
  await apply({ type: "crop", placement, x: 48, y: 60, fit: "cover" });
  const both = await apply({ type: "place", art, section });
  const second = both.pages[0].sections[0].placements[1];
  const one = await apply({ type: "unplace", placement });
  assert.deepEqual(one.art, both.art);
  assert.deepEqual(one.pages[0].sections[0].placements, [second]);
  await apply({ type: "withdraw", art });
  await assert.rejects(ask({ manual: add }), Clarify);
});
test("retry the exact initial chat envelope after losing the response", async (t) => {
  const db = await fixture(t);
  await migrate(db);
  const token = await login(db, await issue(db, "fern"));
  const s = { token, w: (await home(db, token)).spaces[0].id, db };
  const q = {
    operation: crypto.randomUUID(),
    base: 0,
    live: 0,
    input: { text: "Create my portfolio", section: undefined },
  };
  const plan = await review(s, q);
  assert.deepEqual(await review(s, q), plan);
});
test("placement follows current title across renames and refuses collisions", async (t) => {
  const { s, ask, section, apply } = await setup(t);
  const first = (await apply(add)).art[0];
  const second = (
    await apply({ ...add, asset: "reed", meta: { ...add.meta, title: "Reed" } })
  ).art[1];
  const rename = async (art: string, title: string) =>
    apply({ type: "metadata", art, meta: { ...add.meta, title } });
  await rename(first.id, "Ocean");
  await rename(second.id, "Tide");
  const plan = await ask({ text: "Place Tide here", section });
  assert.equal(plan.document.pages[0].sections[0].placements[0].art, second.id);
  await decide(s, plan.operation, "reject");
  await rename(first.id, "tIdE");
  const prior = await workspace(s);
  await assert.rejects(ask({ text: "Place Tide here", section }), Clarify);
  assert.deepEqual(await workspace(s), prior);
});
test("failed withdrawal rolls back rights and can retry the reviewed change", async (t) => {
  const { s, apply, section, release, ask } = await setup(t);
  const art = (await apply(add)).art[0].id;
  await apply({ type: "place", section, art });
  await decide(s, (await release()).operation, "publish");
  const change = await ask({ manual: { type: "withdraw", art } });
  const prior = await workspace(s);
  await s.db.query(
    "alter table decisions add constraint interrupted check(false) not valid",
  );
  await assert.rejects(decide(s, change.operation, "accept"), /interrupted/);
  assert.deepEqual(await workspace(s), prior);
  await s.db.query("alter table decisions drop constraint interrupted");
  assert.equal(await decide(s, change.operation, "accept"), 4);
  assert.equal(await decide(s, change.operation, "accept"), 4);
  const final = await workspace(s);
  assert.equal(final.base, 4);
  assert.equal(final.released?.art.length, 0);
  assert.deepEqual(final.withdrawn, [art]);
});

test("Reviewed layouts preserve manual styling, placement identity and rights across releases", async (t) => {
  const { s, ask, apply, section, release } = await setup(t);
  const art = (await apply(add)).art[0].id;
  const p = await apply({ type: "place", section, art });
  await apply({
    type: "crop",
    placement: p.pages[0].sections[0].placements[0].id,
    x: 20,
    y: 75,
    fit: "cover",
  });
  await apply({ type: "collect", title: "Coast", works: [art] });
  await apply({ type: "style", style: "night" });
  const old = await apply({ type: "font", face: "Sans" });
  const request = await release();
  await decide(s, request.operation, "publish");
  const skip = await ask({ text: "Use Afterlight" });
  await decide(s, skip.operation, "reject");
  assert.deepEqual((await workspace(s)).draft, old);
  for (const design of [
    "Quiet Wall",
    "Folio No. 1",
    "Afterlight",
    "Quiet Wall",
  ] as const) {
    const plan = await ask({ text: "Use " + design });
    assert.deepEqual(plan.document, {
      ...old,
      profile: { ...old.profile, design },
    });
    await decide(s, plan.operation, "accept");
    const saved = await workspace(s);
    assert.deepEqual(saved.draft, plan.document);
    assert.equal(saved.live, 1);
    assert.equal(saved.released?.profile.design, undefined);
  }
  await apply({ type: "withdraw", art });
  await apply({ type: "template", design: "Afterlight" });
  assert.equal((await workspace(s)).released?.art.length, 0);
  assert.equal((await release()).document.art.length, 0);
});

test("Pixel Field: local order, crop, captions, duplicate delivery and withdrawal across release and recovery", async (t) => {
  const { s, ask, apply, section, release } = await setup(t);
  const first = (await apply(add)).art[0];
  await apply({ type: "place", art: first.id, section });
  const before = await apply({ type: "place", art: first.id, section });
  const [original, repeat] = before.pages[0].sections[0].placements;
  const edit = {
    type: "framing",
    position: 1,
    caption: "Near shore",
    fit: "cover",
    x: 7,
    y: 29,
    placement: repeat.id,
  } as const;
  await assert.rejects(ask({ manual: { ...edit, position: 3 } }), Conflict);
  const q = await ask({ manual: edit });
  const revision = await decide(s, q.operation, "accept");
  assert.equal(await decide(s, q.operation, "accept"), revision);
  const changed = await apply({ type: "template", design: "Pixel Field" });
  assert.deepEqual(changed.art, before.art);
  const [moved, other] = changed.pages[0].sections[0].placements;
  assert.deepEqual(other, original);
  assert.deepEqual(moved, {
    ...repeat,
    caption: edit.caption,
    fit: edit.fit,
    x: 7,
    y: 29,
  });
  const test = await release();
  await decide(s, test.operation, "publish");
  await apply({ type: "template", design: "Folio No. 1" });
  assert.deepEqual((await workspace(s)).released, changed);
  await apply({ type: "withdraw", art: first.id });
  await assert.rejects(ask({ manual: edit }), Conflict);
  const plan = await ask({ manual: { type: "restore", target: revision } });
  await decide(s, plan.operation, "accept");
  assert.equal((await workspace(s)).released?.art.length, 0);
  assert.deepEqual(
    (await release()).document.pages[0].sections[0].placements,
    [],
  );
});
