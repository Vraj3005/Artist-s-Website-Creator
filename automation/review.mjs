// Offline gate. Only trusted connector code may supply authenticated GitHub metadata.
// It cannot run instructions, amend code, push, merge or deploy.
const branches = new Map([
  ["11C", "phase-11c-product-experience"],
  ["11D", "phase-11d-artist-templates"],
  ["11E", "phase-11e-experience-validation"],
  ["12A", "phase-12"],
  ["12B", "phase-12b"],
  ["12C", "phase-12c"],
  ["12D", "phase-12d"],
  ["13A", "phase-13"],
  ["13B", "phase-13b"],
  ["13C", "phase-13c"],
  ["13D", "phase-13d"],
]);
function reviewedBase(body, sha) {
  const markers = body
    .split(/\r?\n/)
    .slice(2)
    .filter((line) => /^\s*reviewed\s+base/i.test(line));
  return (
    markers.length === 1 && body.split(/\r?\n/)[2] === "Reviewed base " + sha
  );
}
function phaseMarker(body, phase) {
  const lines = body.split(/\r?\n/);
  return (
    !lines
      .slice(4)
      .some((line) =>
        /^\s*(?:\[SEDANI-REVIEW\]|(?:FIX|READY|DECISION)\s*$)/i.test(line),
      ) &&
    lines[3] === "Standing merge authorized for Phase " + phase &&
    lines.filter((line) => /^\s*standing\s+merge/i.test(line)).length === 1
  );
}
export function inspect(db, policy, event, pr) {
  const repo = "Vraj3005/Artist-s-Website-Creator";
  if (
    !policy.reviewer ||
    !policy.app ||
    !Number.isSafeInteger(policy.pr) ||
    policy.pr < 1 ||
    !branches.has(policy.phase ?? "11C") ||
    !event.verified ||
    pr.state !== "open" ||
    pr.repo !== repo ||
    event.repo !== repo ||
    pr.number !== policy.pr ||
    event.number !== policy.pr ||
    pr.headRepo !== repo ||
    pr.branch !== branches.get(policy.phase ?? "11C") ||
    (/^(12|13)/.test(policy.phase ?? "") &&
      (!/^[a-f0-9]{40}$/.test(policy.baseSha) ||
        policy.baseSha !== pr.baseSha ||
        policy.headSha !== pr.sha)) ||
    pr.base !== "main" ||
    (policy.phase === "11D" && pr.number !== 2) ||
    event.authorId !== policy.reviewer ||
    event.appId !== policy.app ||
    !event.id ||
    event.edited ||
    event.action !== "created"
  )
    return "ignore";
  const m =
    /^\[SEDANI-REVIEW\] ([a-f0-9]{40})\r?\n(FIX|READY|DECISION)(?:\r?\n|$)/.exec(
      event.body,
    );
  if (!m || m[1] !== pr.sha) return "ignore";
  db.exec(
    "CREATE TABLE IF NOT EXISTS reviews(pr INTEGER,sha TEXT,comment TEXT UNIQUE,status TEXT,PRIMARY KEY(pr,sha)); BEGIN IMMEDIATE",
  );
  try {
    const prior = db.prepare("SELECT * FROM reviews WHERE pr=?").all(pr.number);
    if (
      prior.some((x) => x.status !== "FIX") ||
      (prior.length >= 2 && m[2] === "FIX")
    )
      return "hold";
    // A machine-readable authorization permits preflight only. Never execute prose.
    if (
      /^(12|13)/.test(policy.phase ?? "") &&
      m[2] === "READY" &&
      (!reviewedBase(event.body, pr.baseSha) ||
        (policy.phase.startsWith("13") &&
          !phaseMarker(event.body, policy.phase)))
    )
      return "hold";
    const ok = db
      .prepare("INSERT OR IGNORE INTO reviews VALUES (?,?,?,?)")
      .run(pr.number, m[1], String(event.id), m[2]);
    return ok.changes
      ? {
          FIX: "triage",
          DECISION: "owner",
          READY: /^(12|13)/.test(policy.phase ?? "") ? "preflight" : "approval",
        }[m[2]]
      : "ignore";
  } finally {
    db.exec("COMMIT");
  }
}
