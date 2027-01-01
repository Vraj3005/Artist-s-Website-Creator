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
for (const phase of ["12A", "12B", "12C", "12D", "13A", "13B", "13C", "13D"]) {
  p.phase = phase;
  pr.branch = phase.endsWith("A")
    ? "phase-" + phase.slice(0, 2)
    : "phase-" + phase.toLowerCase();
  p.baseSha = pr.baseSha = "1".repeat(40);
  for (const terminal of ["READY", "DECISION"]) {
    db = new DatabaseSync(":memory:");
    const check = (status, opts = {}) =>
      run({
        number: p.pr,
        body:
          "[SEDANI-REVIEW] " +
          pr.sha +
          "\n" +
          status +
          "\nReviewed base " +
          pr.baseSha +
          "\nStanding merge authorized for Phase " +
          p.phase,
        ...opts,
      });
    p.headSha = pr.sha = "2".repeat(40);
    for (const bad of [
      { edited: true },
      { verified: false },
      { authorId: 1 },
      { appId: 3 },
      { number: 1 },
    ])
      assert.equal(check("FIX", bad), "ignore");
    pr.baseSha = "9".repeat(40);
    assert.equal(check("READY"), "ignore");
    pr.baseSha = p.baseSha;
    assert.equal(check("FIX"), "triage");
    assert.equal(check("FIX"), "ignore");
    pr.sha = "3".repeat(40);
    assert.equal(check("FIX"), "ignore");
    p.headSha = pr.sha;
    assert.equal(check("FIX", { id: "2".repeat(40) }), "ignore");
    assert.equal(check("FIX"), "triage");
    p.headSha = pr.sha = "4".repeat(40);
    assert.equal(check("FIX"), "hold");
    assert.equal(run({ number: p.pr }, "READY"), "hold");
    if (phase.startsWith("13")) {
      const lines = [
        "[SEDANI-REVIEW] " + pr.sha,
        "READY",
        "Reviewed base " + pr.baseSha,
        "Standing merge authorized for Phase " + phase,
      ];
      for (const bad of [
        { authorId: 99 },
        { appId: 7 },
        { edited: true },
        { verified: false },
        {
          body: ["[SEDANI-REVIEW] " + "3".repeat(40), ...lines.slice(1)].join(
            "\n",
          ),
        },
      ])
        assert.equal(check("READY", bad), "ignore");
      for (const bad of [
        lines.slice(0, 3),
        [...lines.slice(0, 3), "Standing merge authorized for Phase 12D"],
        [...lines, lines[0]],
        [...lines, "FIX"],
        [...lines, "DECISION"],
        [...lines, "READY"],
      ])
        for (const separator of ["\n", "\r\n"]) {
          assert.equal(check("READY", { body: bad.join(separator) }), "hold");
          assert.equal(
            db
              .prepare("select count(*) n from reviews where pr=? and sha=?")
              .get(p.pr, pr.sha).n,
            0,
          );
        }
    }
    assert.equal(check(terminal), terminal === "READY" ? "preflight" : "owner");
    assert.equal(check(terminal), "hold");
  }
}
console.log(
  "12A–D and 13A–D review gates passed including both terminal paths after two fixes",
);
for (const newline of ["\n", "\r\n"]) {
  db = new DatabaseSync(":memory:");
  const marker = "Reviewed base " + pr.baseSha;
  const ready = (...lines) =>
    run({
      number: p.pr,
      body: [
        "[SEDANI-REVIEW] " + pr.sha,
        "READY",
        ...lines,
        "Standing merge authorized for Phase " + p.phase,
      ].join(newline),
    });
  const phaseLine = "Standing merge authorized for Phase " + p.phase;
  const other = "Standing merge authorized for Phase 13B";
  for (const extra of [
    [],
    ["wrong"],
    ["example", phaseLine],
    [phaseLine, phaseLine],
    [phaseLine, other],
  ]) {
    assert.equal(
      run({
        number: p.pr,
        body: ["[SEDANI-REVIEW] " + pr.sha, "READY", marker, ...extra].join(
          newline,
        ),
      }),
      "hold",
    );
  }
  for (const bad of [
    [marker, other],
    [marker, phaseLine],
    ["example", marker],
    [marker, "example"],
    [],
    [marker, marker],
    [marker + " "],
    [marker.slice(0, -1)],
    ["Reviewed base " + pr.sha],
    [marker, "Reviewed base " + pr.sha],
    [marker, "Reviewed base: bad"],
  ])
    assert.equal(ready(...bad), "hold");
  assert.equal(ready(marker), "preflight");
  p.phase = "12D";
  pr.branch = "phase-12d";
  db = new DatabaseSync(":memory:");
  assert.equal(ready("example", marker), "hold");
  assert.equal(ready(marker), "preflight");
  p.phase = "13D";
  pr.branch = "phase-13d";
  assert.equal(ready(marker), "hold");
}
