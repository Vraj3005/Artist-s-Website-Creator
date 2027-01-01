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
import { mkdtemp, writeFile, readFile, rm, unlink } from "node:fs/promises";
import { deliver } from "../src/delivery";
import { owned, workspaceInfo } from "../src/identity";
test("reader cannot commit accidental write via shared scope", async (t) => {
  const db = await fixture(t);
  await migrate(db);
  const a = await login(db, await issue(db, "oak"));
  const b = await login(db, await issue(db, "birch"));
  const ws = (await home(db, a)).spaces[0].id;
  await db.query("insert into readers values($1,$2)", [
    ws,
    (await home(db, b)).user.id,
  ]);
  await assert.rejects(
    owned(db, b, ws, async (c) =>
      c.query("update workspaces set name='changed' where id=$1", [ws]),
    ),
    Denied,
  );
  assert.deepEqual(await workspaceInfo(db, b, ws), {
    name: "oak studio",
    owner: false,
  });
  await db.query("delete from readers");
  await assert.rejects(workspaceInfo(db, b, ws), Denied);
  assert.equal((await home(db, a)).spaces[0].name, "oak studio");
});
test("exclusive delivery conflict leaves no account and retry works once", async (t) => {
  const db = await fixture(t);
  await migrate(db);
  const dir = await mkdtemp("./trial-");
  t.after(() => rm(dir, { recursive: true }));
  const path = dir + "/code";
  await writeFile(path, "reserved");
  await assert.rejects(deliver(db, "birch", path));
  assert.equal(await readFile(path, "utf8"), "reserved");
  for (const table of ["artists", "identities", "workspaces", "local_codes"])
    assert.equal(
      (await db.query("select count(*) from " + table)).rows[0].count,
      "0",
    );
  await unlink(path);
  await deliver(db, "birch", path);
  const code = await readFile(path, "utf8");
  await login(db, code);
  await assert.rejects(login(db, code), Denied);
});
test("write interruption rolls back and respects replacement", async (t) => {
  const db = await fixture(t);
  await migrate(db);
  const dir = await mkdtemp("./trial-");
  t.after(() => rm(dir, { recursive: true }));
  const path = dir + "/code";
  await assert.rejects(
    deliver(db, "fern", path, async () => {
      throw Error("disk full");
    }),
    /disk full/,
  );
  await assert.rejects(readFile(path), { code: "ENOENT" });
  await assert.rejects(
    deliver(db, "fern", path, async () => {
      await unlink(path);
      await writeFile(path, "reserved");
    }),
    /Destination changed/,
  );
  assert.equal(await readFile(path, "utf8"), "reserved");
  for (const table of ["artists", "identities", "workspaces", "local_codes"])
    assert.equal(
      (await db.query("select count(*) from " + table)).rows[0].count,
      "0",
    );
});
