import type { Pool } from "pg";
import { open, lstat, unlink, type FileHandle } from "node:fs/promises";
import { issue } from "./identity";
export async function deliver(
  db: Pool,
  alias: string,
  path: string,
  write = (file: FileHandle, code: string) => file.writeFile(code),
) {
  const file = await open(path, "wx", 0o600);
  const created = await file.stat();
  async function ours() {
    const current = await lstat(path).catch(() => null);
    return current?.dev === created.dev && current.ino === created.ino;
  }
  try {
    await issue(db, alias, async (code) => {
      await write(file, code);
      await file.sync();
      if (!(await ours())) throw Error("Destination changed");
    });
  } catch (e) {
    if (await ours()) await unlink(path);
    throw e;
  } finally {
    await file.close();
  }
}
