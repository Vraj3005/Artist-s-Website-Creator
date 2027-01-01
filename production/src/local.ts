import { connect, record } from "./database";
import { deliver } from "./delivery";
const db = connect();
try {
  await deliver(db, process.argv[2], ".local-code");
  console.log(
    "One-use local sign-in code saved to .local-code for five minutes. Remove after use.",
  );
} catch {
  record("operation-error");
  process.exitCode = 1;
} finally {
  await db.end();
}
