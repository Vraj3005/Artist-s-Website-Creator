import { connect, record } from "./database";
import { migrate } from "./schema";
const db = connect();
try {
  console.log("Applied", await migrate(db));
} catch {
  record("migration-error");
  process.exitCode = 1;
} finally {
  await db.end();
}
