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
const measures = [],
  errors = [];
try {
  for (const slow of [false, true]) {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const cdp = await p.context().newCDPSession(p);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    if (slow) {
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 100,
        downloadThroughput: 250000,
        uploadThroughput: 125000,
      });
    }
    p.on("pageerror", (x) => errors.push(x.message));
    await p.addInitScript(() => {
      window.shifts = 0;
      new PerformanceObserver((es) =>
        es.getEntries().forEach((e) => {
          if (!e.hadRecentInput) window.shifts += e.value;
        }),
      ).observe({ type: "layout-shift", buffered: true });
    });
    for (const route of [
      "landing",
      "Assistant",
      "Edition0",
      "Edition1",
      "Edition2",
      "Edition9",
      "Edition10",
      "Edition11",
    ]) {
      const path =
        route === "landing"
          ? "prototypes/phase-11a2/site/a.html?study=1"
          : "apps/product/?lab=" + route + "#" + route;
      await p.goto(root + path);
      await p.waitForSelector(route === "landing" ? ".object img" : ".heroArt");
      const x = await p.evaluate(async () => {
        await document.fonts.ready;
        await document.querySelector(".object img,.heroArt").decode();
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
        return {
          ms: Math.round(performance.now()),
          bytes: performance
            .getEntriesByType("resource")
            .reduce(
              (s, x) => s + x.transferSize,
              performance.getEntriesByType("navigation")[0].transferSize,
            ),
          shift: window.shifts,
        };
      });
      x.heap = (await cdp.send("Runtime.getHeapUsage")).usedSize;
      if (route.startsWith("Edition")) {
        x.detailMs = await p.evaluate(async () => {
          const t = performance.now();
          document.querySelector(".mount").click();
          await document.querySelector(".detail img").decode();
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
          return Math.round(performance.now() - t);
        });
      }
      measures.push({ slow, route, ...x });
      console.log(route, slow, x.ms);
    }
    await p.close();
  }
  assert.deepEqual(errors, []);
  if (process.env.CAPTURE)
    fs.writeFileSync("docs/11e/lab.json", JSON.stringify(measures, null, 2));
} finally {
  await b.close();
  server.kill();
}
