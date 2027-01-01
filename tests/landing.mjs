import { chromium } from "playwright-core";
import c from "@sparticuz/chromium";
import fs from "node:fs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
const server = spawn(process.execPath, ["serve.mjs", "0"]);
const [url] = await once(server.stdout, "data");
const root = url.toString().trim();
const b = await chromium.launch({
  args: c.args.filter(
    (x) => !["--disable-web-security", "--single-process"].includes(x),
  ),
  executablePath: await c.executablePath(),
});
try {
  const p = await b.newPage({ hasTouch: true, reducedMotion: "reduce" });
  await p.goto(root + "prototypes/phase-11a2/site/a.html?study=1");
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await p.setViewportSize({ width, height: 900 });
    await p.evaluate(async () => {
      scrollTo(0, 0);
      await document.fonts.ready;
      await document.querySelector(".object img").decode();
    });
    if (process.env.CAPTURE && [390, 1440].includes(width))
      await p.screenshot({
        path: "docs/11e/Print" + width + ".jpg",
        quality: 81,
      });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
    );
    await p.locator("#swap").tap();
    await p.locator("#bg").tap();
    assert.match(
      await p.locator("#enter").getAttribute("href"),
      /product.*study=1#Start/,
    );
    assert.equal(await p.locator('a[href^="studio.html"]').count(), 0);
    console.log("Print Lab", width);
  }
  await p.locator(".prompt input").fill("Create a painting website");
  await p.locator(".prompt input").press("Enter");
  await p.waitForSelector("[data-act=signup]");
} finally {
  await b.close();
  server.kill();
}
