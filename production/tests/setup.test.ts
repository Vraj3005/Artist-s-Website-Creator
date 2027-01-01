import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture";
import { migrate } from "../src/schema";
import { home, login, issue, logout } from "../src/identity";
import { startSandbox } from "../src/sandbox";
import { setup, type Preferences } from "../src/setup";
import { review, decide, workspace } from "../src/releases";
process.env.SEDANI_LOCAL_LOGIN = "enabled";
test("Owner setup, concurrent saves, sample acceptance and recovery", async (t) => {
  const db = await fixture(t);
  await migrate(db);
  await assert.rejects(startSandbox(db));
  const token = await login(db, await issue(db, "owner"));
  const w = (await home(db, token)).spaces[0].id;
  const session = { db, token, w };
  const stranger = await login(db, await issue(db, "guest"));
  const input: Preferences = {
    name: "Nila",
    bio: "Painter",
    brief: "Winter",
    goal: "Exhibit",
    discipline: "Art",
    route: "Sample",
    step: 3,
    reference: 2,
  };
  const change = { version: 0, input };
  await assert.rejects(setup({ ...session, token: stranger }, change));
  const saves = await Promise.allSettled([
    setup(session, change),
    setup(session, change),
  ]);
  assert.equal(saves.filter((x) => x.status === "fulfilled").length, 1);
  assert.deepEqual((await setup(session)).current, input);
  const oldPlan = await review(session, {
    base: 0,
    live: 0,
    operation: crypto.randomUUID(),
    input: { manual: { type: "start", name: "Earlier" } },
  });
  await setup(session, { version: 1, input });
  await assert.rejects(decide(session, oldPlan.operation, "accept"));
  await assert.rejects(
    review(session, {
      operation: crypto.randomUUID(),
      base: 0,
      live: 0,
      input: { manual: { type: "start", name: "Old", setupVersion: 1 } },
    }),
  );
  const proposal = await review(session, {
    operation: crypto.randomUUID(),
    base: 0,
    live: 0,
    input: {
      manual: {
        type: "start",
        sample: true,
        setupVersion: 2,
        name: input.name,
        bio: input.bio,
        style: "night",
      },
    },
  });
  assert.equal((await workspace(session)).draft, null);
  await decide(session, proposal.operation, "accept");
  const state = await workspace(session);
  assert.deepEqual(state.draft, proposal.document);
  assert.equal(state.draft.art.length, 3);
  assert.equal(state.live, 0);
  await assert.rejects(setup(session, { version: 2, input }));
  await logout(db, token);
  await assert.rejects(setup(session));
});
