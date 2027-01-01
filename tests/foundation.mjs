import { chromium } from "playwright-core";
import c from "@sparticuz/chromium";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import { createRequire } from "node:module";
const { tsImport } = createRequire(
  new URL("../production/package.json", import.meta.url),
)("tsx/esm/api");
process.env.SEDANI_LOCAL_LOGIN = "enabled";
const { issue } = await tsImport(
  "../production/src/identity.ts",
  import.meta.url,
);
const { connect } = await tsImport(
  "../production/src/database.ts",
  import.meta.url,
);
const db = connect();
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "8167"],
  { cwd: "production", stdio: "inherit" },
);
const url = "http://127.0.0.1:8167";
let b;
try {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error("Server failed");
    try {
      await fetch(url);
      break;
    } catch {
      await wait(100);
    }
  }
  b = await chromium.launch({
    args: c.args.filter(
      (x) => !["--disable-web-security", "--single-process"].includes(x),
    ),
    executablePath: await c.executablePath(),
  });
  const page = await (
    await b.newContext({ hasTouch: true, reducedMotion: "reduce" })
  ).newPage();
  await page.goto(url + "/access");
  await page
    .getByRole("status")
    .getByText(/Database connected/)
    .or(page.getByText(/Database connected/))
    .first()
    .waitFor({ timeout: 5000 });
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
      0,
    );
  }
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  assert.deepEqual(
    await page.evaluate(async () =>
      (await axe.run()).violations.map((x) => x.id),
    ),
    [],
  );
  console.log("Local status, six widths and axe passed");
  page.setDefaultTimeout(6000);
  const code = await issue(
    db,
    "sample" + crypto.randomUUID().replace(/[^a-f]/g, ""),
  );
  await page.getByLabel("Local one-time code").fill(code);
  await page.getByText("Enter studio").click();
  await page.getByLabel("Workspace name").fill("Fig studies");
  await page.getByText("Rename").click();
  await page.getByRole("heading", { name: "Fig studies" }).waitFor();
  await page.reload();
  await page.getByRole("heading", { name: "Fig studies" }).waitFor();
  await (await import("./canvas.mjs")).exercise(page);
  const other = await page.context().newPage();
  await other.goto(page.url());
  await other.getByText("View test release").click();
  await page.goto(url + "/access");
  await page.getByText("Sign out").click();
  await other.getByText("Reload workspace").waitFor({ timeout: 5000 });
  await other.reload();
  await other.getByLabel("Local one-time code").waitFor({ timeout: 5000 });
  await other.close();
  await page.getByLabel("Local one-time code").fill(code);
  await page.getByText("Enter studio").click();
  await page
    .getByRole("alert")
    .filter({ hasText: "Request declined" })
    .waitFor();
  console.log("Local login, rename, refresh, logout, replay denied");
} finally {
  await b?.close();
  server.kill();
  await db.end();
}
