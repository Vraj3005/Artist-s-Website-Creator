import test from "node:test";
import assert from "node:assert/strict";
import { configuration, transaction } from "../src/database";
import { migrate } from "../src/schema";
import { enqueue, claim, complete } from "../src/domain";
import { fixture } from "./fixture";
test("configuration refuses absent or remote host", () => {
  for (const PGHOST of [undefined, "other.invalid"])
    assert.throws(() =>
      configuration({ PGHOST, PGUSER: "sample", PGDATABASE: "sample" }),
    );
});
test("concurrent migration is serialized and detects history drift", async (t) => {
  const db = await fixture(t);
  const runs = await Promise.all([migrate(db), migrate(db)]);
  assert.equal(Math.min(...runs), 0);
  assert.ok(Math.max(...runs) > 0);
  await db.query("update migrations set digest='drift'");
  await assert.rejects(migrate(db), /history differs/);
});
test("outbox rollback, duplicate arrivals, two workers, retry fencing", async (t) => {
  const db = await fixture(t);
  await migrate(db);
  const input = { kind: "media", subject: crypto.randomUUID() } as const;
  await assert.rejects(
    transaction(db, async (c) => {
      await enqueue(c, input);
      throw Error("interrupted");
    }),
    /interrupted/,
  );
  assert.equal(await transaction(db, claim), undefined);
  await Promise.all(
    Array.from({ length: 12 }, () => transaction(db, (c) => enqueue(c, input))),
  );
  const batch = (
    await Promise.all([transaction(db, claim), transaction(db, claim)])
  ).filter(Boolean);
  assert.equal(batch.length, 1);
  const { id, lease } = batch[0];
  await db.query("update jobs set available_at=now()-interval '1 second'");
  const next = await transaction(db, claim);
  assert.equal(next.id, id);
  for (const [key, expected] of [
    [lease, false],
    [next.lease, true],
    [next.lease, false],
  ] as const)
    assert.equal(await transaction(db, (c) => complete(c, id, key)), expected);
  assert.equal(await transaction(db, claim), undefined);
});
