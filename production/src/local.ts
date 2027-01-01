import { writeFile } from "node:fs/promises";
import { connect, record } from "./database";
import { issue } from "./identity";
const db = connect();
try {
  const code = await issue(db, process.argv[2]);
  await writeFile(".local-code", code, { flag: "wx", mode: 0o600 });
  console.log(
    "One-use local sign-in code saved to .local-code for five minutes. Remove after use.",
  );
} catch {
  record("operation-error");
  process.exitCode = 1;
} finally {
  await db.end();
}
