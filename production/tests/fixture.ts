import { connect } from "../src/database";
import type { TestContext } from "node:test";
export async function fixture(t: TestContext) {
  const admin = connect();
  const name = "trial_" + crypto.randomUUID().replaceAll("-", "");
  await admin.query("create schema " + name);
  const db = connect(name);
  t.after(async () => {
    await db.end();
    try {
      await admin.query("drop schema " + name + " cascade");
    } finally {
      await admin.end();
    }
  });
  return db;
}
