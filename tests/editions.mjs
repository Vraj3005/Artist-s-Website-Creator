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
import sharp from "sharp";

const urlBase = root + "apps/product/",
  rows = [],
  errors = [];
try {
  for (let k = 0; k < 12; k++) {
    const ctx = await b.newContext({
      hasTouch: true,
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 900 },
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(12000);
    p.on("pageerror", (x) => errors.push(x.message));
    await p.addInitScript(() => {
      window.cls = 0;
      new PerformanceObserver((es) =>
        es.getEntries().forEach((x) => {
          if (!x.hadRecentInput) window.cls += x.value;
        }),
      ).observe({ type: "layout-shift", buffered: true });
    });
    await p.goto(urlBase + "#Edition" + k);
    await p.waitForSelector(".heroArt");
    const stats = await p.evaluate(async () => {
      await document.fonts.ready;
      await document.querySelector(".heroArt").decode();
      return {
        ready: performance.now(),
        bytes: performance
          .getEntriesByType("resource")
          .reduce(
            (s, x) => s + x.transferSize,
            performance.getEntriesByType("navigation")[0].transferSize,
          ),
        heap: performance.memory.usedJSHeapSize,
      };
    });
    await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    stats.axe = await p.evaluate(async () =>
      (
        await axe.run(document.querySelector("article"), {
          runOnly: {
            type: "rule",
            values: [
              "color-contrast",
              "button-name",
              "image-alt",
              "nested-interactive",
            ],
          },
        })
      ).violations.map((x) => x.id),
    );
    for (let w of [1440, 390, 320, 768, 1024, 1920]) {
      await p.setViewportSize({ width: w, height: w < 500 ? 844 : 900 });
      const check = await p.evaluate(async () => {
        // Let responsive picture selection settle before asserting the final source decodes.
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
        await Promise.all([...document.images].map((x) => x.decode()));
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          clip: [...document.querySelectorAll(".edition button")]
            .filter(
              (x) =>
                x.getBoundingClientRect().right > innerWidth + 1 ||
                x.getBoundingClientRect().left < -1,
            )
            .map((x) => x.className),
          cls: window.cls,
          contain: [...document.images].every(
            (i) =>
              getComputedStyle(i).objectFit === "contain" && i.naturalWidth > 0,
          ),
        };
      });
      if (w === 1440 || w === 390) {
        const img = await p.screenshot({ type: "jpeg", quality: 83 });
        if (process.env.CAPTURE)
          await sharp(img).toFile("docs/11e/" + k + "-" + w + ".jpg");
        if (w === 1440 && k >= 10 && process.env.CAPTURE)
          await sharp(img)
            .resize(620)
            .webp()
            .toFile("apps/product/covers/" + k + ".webp");
      }
      const timing = await p.evaluate(async () => {
        let t = performance.now();
        document.querySelector(".mount").click();
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
        return performance.now() - t;
      });
      await p.waitForSelector(".detail");
      await p.locator('[data-turn^="zoom"]').first().tap();
      await p.waitForSelector(".magnify");
      await p.locator('[data-turn="groups:0"]').tap();
      await p.locator('[data-turn="group:0"]').tap();
      assert.equal(await p.locator(".plate").count(), 3);
      await p.locator('[data-turn="page:2"]').focus();
      await p.keyboard.press("Enter");
      assert.match(await p.locator("article").innerText(), /My series/);
      await p.locator('[data-turn="page:3"]').click();
      await p.locator('[data-turn="ask:-1"]').click();
      await p.waitForSelector("text=Preview only.", { state: "attached" });
      await p.locator(".signature").evaluate((x) => x.click());
      rows.push({ k, w, ...check, timing, ...(w === 1440 ? stats : {}) });
    }
    console.log(
      k,
      rows
        .filter((x) => x.k === k && (x.clip.length || x.overflow || !x.contain))
        .map((x) => [x.w, x.clip]),
    );
    await p.evaluate(() => {
      document.querySelector(".mount").click();
    });
    await p.waitForSelector(".detail aside", { state: "visible" });
    await ctx.close();
  }
  if (process.env.CAPTURE)
    fs.writeFileSync("docs/11e/results.json", JSON.stringify(rows, null, 2));
  assert.deepEqual(
    rows.flatMap((x) => x.axe || []),
    [],
  );
  assert.deepEqual(errors, []);
  assert.equal(
    rows.filter((x) => x.overflow || x.clip.length || !x.contain).length,
    0,
  );
} finally {
  await b.close();
  server.kill();
}
