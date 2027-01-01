import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture";
import { migrate } from "../src/schema";
import { issue, login, home, Denied } from "../src/identity";
import { read, save } from "../src/portfolio";
import { Conflict, type Command } from "../src/model";
process.env.SEDANI_LOCAL_LOGIN = "enabled";
const meta = {
  title: "Tide",
  alt: "Blue shore",
  medium: "Ink",
  credit: "Sample",
  description: "Sea",
};
async function setup(t: TestContext) {
  const db = await fixture(t);
  await migrate(db);
  const a = await login(db, await issue(db, "iris"));
  const w = (await home(db, a)).spaces[0].id;
  let rev = 0;
  async function edit(command: Command) {
    rev = await save(db, a, w, {
      operation: crypto.randomUUID(),
      base: rev,
      command,
    });
    return (await read(db, a, w)).draft!;
  }
  const start = await edit({ type: "start", name: "Iris" });
  return { db, a, w, edit, start };
}
test("work identities, credits, independent crops, current withdrawal over historical content", async (t) => {
  const { db, a, w, edit, start } = await setup(t);
  const work = (await edit({ type: "add", asset: "tide", meta })).art[0];
  const page = start.pages[0],
    s = page.sections[0].id;
  await edit({ type: "collect", title: "Prints", works: [work.id] });
  await edit({ type: "collect", title: "Sea", works: [work.id] });
  await edit({ type: "place", section: s, art: work.id });
  const second = (await edit({ type: "page", title: "Archive" })).pages[1];
  const two = await edit({
    type: "place",
    section: second.sections[0].id,
    art: work.id,
  });
  await edit({
    type: "crop",
    placement: two.pages[0].sections[0].placements[0].id,
    fit: "cover",
    x: 23,
    y: 75,
  });
  await edit({
    type: "metadata",
    art: work.id,
    meta: { ...meta, title: "Sea II" },
  });
  const latest = await edit({ type: "profile", name: "Iris", bio: "Painting" });
  assert.equal(latest.pages[0].sections[0].placements[0].x, 23);
  assert.equal(latest.pages[1].sections[0].placements[0].x, 50);
  assert.deepEqual(latest.art[0], { ...work, title: "Sea II" });
  assert.deepEqual(
    latest.groups.map((g) => g.works),
    [[work.id], [work.id]],
  );
  assert.deepEqual((await read(db, a, w, 1)).draft, start);
  assert.equal(
    (await db.query("select count(*) from fragments")).rows[0].count,
    "11",
  );
  await edit({ type: "withdraw", art: work.id });
  await assert.rejects(
    db.query(
      "insert into revision_parts select workspace,rev,1000,fragment from revision_parts where rev=1 limit 1",
    ),
    /Sealed/,
  );
  await assert.rejects(
    db.query("update portfolios set head=1"),
    /Invalid head/,
  );
  await assert.rejects(
    db.query("update originals set withdrawn=false"),
    /Immutable/,
  );
  assert.deepEqual((await read(db, a, w, 7)).withdrawn, [work.id]);
  await assert.rejects(db.query("update fragments set body='{}'"), /Immutable/);
});
test("competing saves, operation replay, wrong tenant and invalid placement", async (t) => {
  const { db, a, w, start } = await setup(t);
  const b = await login(db, await issue(db, "mira"));
  await assert.rejects(read(db, b, w), Denied);
  const input = {
    base: 1,
    operation: crypto.randomUUID(),
    command: { type: "style", style: "night" },
  } as const;
  await assert.rejects(save(db, b, w, input), Denied);
  await assert.rejects(
    save(db, a, w, {
      ...input,
      command: {
        type: "place",
        section: start.pages[0].sections[0].id,
        art: crypto.randomUUID(),
      },
    }),
  );
  assert.equal((await read(db, a, w)).current, 1);
  assert.deepEqual(
    await Promise.all([save(db, a, w, input), save(db, a, w, input)]),
    [2, 2],
  );
  await assert.rejects(
    save(db, a, w, { ...input, command: { type: "style", style: "paper" } }),
    Conflict,
  );
  const two = await Promise.allSettled(
    ["one", "two"].map((name) =>
      save(db, a, w, {
        operation: crypto.randomUUID(),
        base: 2,
        command: { type: "profile", name, bio: "" },
      }),
    ),
  );
  assert.equal(two.filter((x) => x.status === "fulfilled").length, 1);
  assert.equal((await read(db, a, w)).current, 3);
  assert.equal(await save(db, a, w, input), 2);
});
