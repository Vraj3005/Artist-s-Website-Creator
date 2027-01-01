import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./fixture";
import { migrate } from "../src/schema";
import { issue, login, logout, home, rename, Denied } from "../src/identity";
process.env.SEDANI_LOCAL_LOGIN = "enabled";
test("code is single-use, local-only and expires", async (t) => {
  const db = await fixture(t);
  await migrate(db);
  const code = await issue(db, "iris");
  const attempts = await Promise.allSettled([login(db, code), login(db, code)]);
  assert.equal(attempts.filter((x) => x.status === "fulfilled").length, 1);
  const old = await issue(db, "iris");
  await db.query("update local_codes set expires=now()");
  await assert.rejects(login(db, old), Denied);
  delete process.env.SEDANI_LOCAL_LOGIN;
  try {
    await assert.rejects(issue(db, "iris"), Denied);
  } finally {
    process.env.SEDANI_LOCAL_LOGIN = "enabled";
  }
});
test("owners are isolated, reader revocation and logout are enforced", async (t) => {
  const db = await fixture(t);
  await migrate(db);
  const [a, b] = await Promise.all(
    ["iris", "mira"].map(async (alias) => login(db, await issue(db, alias))),
  );
  const ws = (await home(db, a)).spaces[0].id;
  const other = await home(db, b);
  assert.equal(other.spaces.length, 1);
  assert.notEqual(other.spaces[0].id, ws);
  await assert.rejects(rename(db, b, ws, "wrong"), Denied);
  await db.query("insert into readers values($1,$2)", [ws, other.user.id]);
  assert.equal(
    (await home(db, b)).spaces.find((w) => w.id === ws)?.owner,
    false,
  );
  await assert.rejects(rename(db, b, ws, "wrong"), Denied);
  await db.query("delete from readers");
  assert.equal((await home(db, b)).spaces.length, 1);
  await rename(db, a, ws, "Test");
  await logout(db, a);
  await assert.rejects(rename(db, a, ws, "Revoked"), Denied);
  const again = await login(db, await issue(db, "iris"));
  assert.equal((await home(db, again)).spaces[0].name, "Test");
  await db.query("update artists set disabled=true");
  await assert.rejects(home(db, b), Denied);
  await db.query("update artists set disabled=false");
  await db.query("update sessions set expires=now()");
  await assert.rejects(home(db, again), Denied);
});
