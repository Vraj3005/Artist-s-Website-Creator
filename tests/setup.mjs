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
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "8177"],
  { cwd: "production", stdio: "inherit" },
);
const url = "http://127.0.0.1:8177";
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
  if (process.env.GUEST_TEST) await (await import("./guest.mjs")).guest(b, db);
  const page = await (
    await b.newContext({ hasTouch: true, reducedMotion: "reduce" })
  ).newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  await page.goto(url);
  await page.getByLabel("Describe your portfolio").fill("An alpine exhibition");
  await page.getByText("Afterlight").first().click();
  await page.getByText("Start with this reference").click();
  await page
    .getByLabel("Local one-time code")
    .fill(
      await issue(db, "studio" + crypto.randomUUID().replace(/[^a-f]/g, "")),
    );
  await page.getByText("Enter studio").click();
  await page.getByText("Start or resume").click();
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 820 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + "/setup" + width + ".jpg",
      });
  }
  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByLabel("Artist or studio name").fill("June North");
  const bio = page.getByLabel("Biography");
  await bio.fill("Accepted biography");
  for (const fail of [true, false]) {
    let release;
    const gate = new Promise((r) => (release = r));
    let signal;
    const entered = new Promise((r) => (signal = r));
    await page.route(
      "**/setup?*",
      async (route) => {
        signal();
        await gate;
        if (fail) await route.abort();
        else await route.continue();
      },
      { times: 1 },
    );
    await page.getByText("Continue →").tap();
    await entered;
    const frozen = await bio.isDisabled();
    release();
    assert.ok(frozen, "save must freeze edits");
    if (fail) {
      await page.getByRole("alert").waitFor();
      assert.equal(await bio.inputValue(), "Accepted biography");
      assert.ok(await bio.isEditable());
    }
  }
  assert.equal(
    await page.getByLabel("Creative brief").inputValue(),
    "An alpine exhibition",
  );
  assert.equal(await page.getByLabel("Design reference").inputValue(), "2");
  await page.getByText("Save and exit").click();
  await page.getByText("Start or resume").click();
  assert.equal(
    await page.getByLabel("Creative brief").inputValue(),
    "An alpine exhibition",
  );
  await page.getByText("Continue →").click();
  await page.getByText("Sample · Three").click();
  await page.getByText("Review draft").click();
  await page.getByText("Accepted biography").waitFor();
  await page.getByText("Create private draft").click();
  await page.waitForURL("**/canvas?w=**");
  await page.reload();
  await page.getByText("Accepted biography").first().waitFor();
  await page.locator(".folio").getByText("June North").first().waitFor();
  assert.equal(await page.locator(".folio img").count(), 3);
  assert.deepEqual(errors, []);
  console.log("Brief, reference, save, resume and sample draft passed");
} finally {
  await b?.close();
  server.kill();
  await db.end();
}
