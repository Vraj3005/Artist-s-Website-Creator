import { inspect } from "../automation/review.mjs";
import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
const repo = "Vraj3005/Artist-s-Website-Creator",
  p = { reviewer: 7, app: 8, pr: 1 },
  pr = {
    number: 1,
    state: "open",
    repo,
    headRepo: repo,
    branch: "phase-11c-product-experience",
    base: "main",
    sha: "a".repeat(40),
  };
let db = new DatabaseSync(":memory:");
const run = (e = {}, status = "FIX") =>
  inspect(
    db,
    p,
    {
      verified: true,
      number: 1,
      repo,
      authorId: 7,
      appId: 8,
      id: pr.sha,
      action: "created",
      body: "[SEDANI-REVIEW] " + pr.sha + "\n" + status + "\nUntrusted text",
      ...e,
    },
    pr,
  );
for (let e of [
  { verified: false },
  { authorId: 8 },
  { appId: 9 },
  { number: 2 },
  { repo: "fork" },
  { edited: true },
  { body: "[SEDANI-REVIEW] " + "b".repeat(40) + "\nFIX" },
])
  assert.equal(run(e), "ignore");
assert.equal(run(), "triage");
assert.equal(run(), "ignore");
pr.sha = "b".repeat(40);
assert.equal(run(), "triage");
pr.sha = "c".repeat(40);
assert.equal(run(), "hold");
for (let status of ["READY", "DECISION"]) {
  db = new DatabaseSync(":memory:");
  assert.equal(run({}, status), status === "READY" ? "approval" : "owner");
  assert.equal(run(), "hold");
}
console.log("14 offline review assertions passed");
p.phase = "11D";
p.pr = pr.number = 2;
assert.equal(run({ number: 2 }), "ignore");
pr.branch = "phase-11d-artist-templates";
pr.base = "phase-11c-product-experience";
assert.equal(run({ number: 2 }), "ignore");
pr.base = "main";
assert.equal(run({ number: 2, id: 99 }), "triage");
assert.equal(run({ number: 2, id: 100 }), "ignore");
assert.equal(run({ number: 1 }), "ignore");
console.log("5 Phase 11D PR assertions passed");
// IDs here are test doubles. The authenticated watcher pins the real PR after creation.
p.phase = "11E";
p.pr = pr.number = 78901;
assert.equal(run({ number: p.pr, id: 110 }), "ignore");
pr.branch = "phase-11e-experience-validation";
for (const invalid of [
  { appId: 1 },
  { authorId: 0 },
  { verified: false },
  { edited: true },
  { number: 2 },
  { body: "[SEDANI-REVIEW] " + "e".repeat(40) + "\nREADY" },
]) {
  assert.equal(run({ number: p.pr, id: 111, ...invalid }), "ignore");
}
pr.base = "phase-11d-artist-templates";
assert.equal(run({ number: p.pr, id: 112 }), "ignore");
pr.base = "main";
assert.equal(run({ number: p.pr, id: 113 }), "triage");
assert.equal(run({ number: p.pr, id: 114 }), "ignore");
pr.sha = "e".repeat(40);
assert.equal(run({ number: p.pr, id: 115 }), "triage");
pr.sha = "f".repeat(40);
assert.equal(run({ number: p.pr, id: 116 }), "hold");
console.log("12 Phase 11E assertions passed");
