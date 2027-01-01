import { chromium } from "playwright-core";
import c from "@sparticuz/chromium";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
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
  const page = await b.newPage();
  await page.goto(url);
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
} finally {
  await b?.close();
  server.kill();
}
