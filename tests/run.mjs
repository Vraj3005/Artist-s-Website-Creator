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
const p = await b.newPage({ hasTouch: true, reducedMotion: "reduce" });
p.setDefaultTimeout(4200);
let errors = [],
  checks = [],
  axe = [],
  perf = [],
  flows = [];
p.on("pageerror", (e) => errors.push(e.message));
const act = (a) =>
  p
    .locator('[data-act="' + a + '"]:visible')
    .first()
    .click();
const choose = (k, v) =>
  p
    .locator('[data-key="' + k + '"]:visible')
    .first()
    .selectOption(v);
const visit = async (k, name) => {
  await p.goto(root + "#" + k + "/" + name);
  await p.waitForFunction(
    (n) => document.querySelector(".crumb")?.innerText.includes(n),
    name,
  );
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode()));
  });
};
const shot = async (name) => {
  if (process.env.CAPTURE)
    await p.screenshot({ path: "docs/" + name + ".jpg", quality: 88 });
};
try {
  await p.goto(root + "#A/Home");
  await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  for (let k of "ABC") {
    for (let w of [1440, 390, 320, 768, 1024, 1920]) {
      await p.setViewportSize({ width: w, height: w < 500 ? 844 : 950 });
      for (let n of [
        "Home",
        "Assistant",
        "Editor",
        "Artwork",
        "Templates",
        "Review",
        ...(k === "B"
          ? [
              "Library",
              "WhatsApp",
              "MCP",
              "Analytics",
              "Operations",
              "Account",
              "History",
            ]
          : []),
      ]) {
        await visit(k, n);
        let overflow = await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        checks.push({ k, w, n, overflow });
        if (w === 1440 || (w === 390 && n === "Home"))
          await shot(k + (w === 390 ? "Mobile" : n));
        if ((w === 1440 && n === "Home") || (w === 1440 && k === "B")) {
          for (let tone of ["Dark", "Light"]) {
            await choose("Appearance", tone);
            if (tone === "Dark" && n === "Home") await shot(k + "Dark");
            let result = await p.evaluate(async () =>
              (
                await axe.run({
                  runOnly: {
                    type: "tag",
                    values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
                  },
                })
              ).violations.map((v) => [v.id, v.nodes.map((x) => x.target)]),
            );
            axe.push({ k, n, tone, result });
          }
        }
      }
    }
  }
  for (let k of "ABC") {
    await p.setViewportSize({ width: 1440, height: 960 });
    await p.goto(root + "#" + k + "/Home");
    await p.reload();
    await visit(k, "Home");
    perf.push(
      await p.evaluate(
        (k) => ({
          k,
          ready: performance.now(),
          bytes:
            performance
              .getEntriesByType("resource")
              .reduce((a, x) => a + x.decodedBodySize, 0) +
            performance.getEntriesByType("navigation")[0].decodedBodySize,
        }),
        k,
      ),
    );
  }
  const content = () => p.locator("article").first().innerHTML;
  const before = await content();
  await choose("Appearance", "Dark");
  assert.equal(before, await content());
  await p.reload();
  await visit("C", "Home");
  assert.equal(await p.locator("html").getAttribute("data-tone"), "dark");
  flows.push("Theme independence and persistence");
  await p.fill("textarea", "Make the background darker");
  await p.press("textarea", "Enter");
  await act("apply");
  await act("undo");
  await act("redo");
  await visit("B", "Editor");
  await act("lock");
  await choose("font", "Inter");
  assert.equal(await p.locator("[data-key=font]").inputValue(), "News");
  flows.push("Keyboard proposal, apply, undo, redo, typography lock");
  await visit("B", "Templates");
  await act("fav:0");
  await choose("mode", "Favorites");
  assert.equal(await p.locator("#cards section").count(), 1);
  await act("template:0");
  await choose("second", "Folio No. 1");
  assert.equal(await p.locator("dialog article").count(), 2);
  await p.keyboard.press("Escape");
  flows.push("Favorite, compare, Escape");
  await visit("B", "WhatsApp");
  await act("pair");
  await act("painting");
  await p.waitForSelector("[data-act=apply]");
  await act("correct");
  await act("apply");
  await act("request");
  await act("expire");
  await act("release");
  assert.match(await p.locator("[role=status]").textContent(), /Invalid/);
  await act("request");
  await act("release");
  assert.match(await p.locator("[role=status]").textContent(), /receipt/);
  await p.fill("textarea", "Yes, publish");
  await p.press("textarea", "Enter");
  assert.match(await p.locator("[role=status]").textContent(), /Invalid/);
  await act("request");
  await act("unlink");
  assert.equal(await p.locator("textarea").count(), 0);
  flows.push(
    "Remote correction, expiry denial, approval, replay denial, unlink",
  );
  await visit("B", "MCP");
  await act("grant");
  await act("read");
  await act("grant");
  await act("read");
  assert.match(await p.locator("main").innerText(), /Access denied/);
  flows.push("Read grant and revoke");
  await p.setViewportSize({ width: 320, height: 720 });
  await visit("B", "Library");
  for (let name of [
    "Inputs",
    "Actions",
    "Navigation",
    "Feedback",
    "Tokens",
    "Motion",
    "Data",
  ]) {
    await p.tap('[data-act="tab:' + name + '"]');
    checks.push({
      name,
      overflow: await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    });
  }
  await visit("B", "Account");
  await choose("profile", "Viewer");
  await visit("B", "Editor");
  let frozen = await content();
  await act("next");
  assert.equal(frozen, await content());
  await visit("B", "Review");
  await act("request");
  assert.equal(await p.locator("[data-act=release]").count(), 0);
  await visit("B", "Account");
  await choose("profile", "Owner");
  flows.push("Viewer denied edit and release review");
  await visit("B", "Home");
  await p.fill("textarea", "Make the background darker");
  await p.press("textarea", "Enter");
  await act("cancel");
  assert.equal(await p.locator("[data-act=apply]").count(), 0);
  await act("interrupt");
  await act("retry");
  await act("reject");
  flows.push("Home handoff, cancellation, interruption, retry, rejection");
  await visit("B", "WhatsApp");
  await act("pair");
  await act("request");
  await act("undo");
  assert.equal(await p.locator("[data-act=release]").count(), 0);
  await visit("B", "Account");
  await act("disconnect");
  await visit("B", "WhatsApp");
  assert.equal(await p.locator("textarea").count(), 0);
  flows.push("Revision invalidation and owner device revocation");
  await visit("B", "Artwork");
  await act("batch");
  let file = {
    name: "sample.png",
    mimeType: "image/png",
    buffer: Buffer.from("metadata only"),
  };
  await p
    .locator("#files")
    .setInputFiles([
      file,
      file,
      { ...file, name: "text.txt", mimeType: "text/plain" },
    ]);
  assert.match(await p.locator("#results").innerText(), /Duplicate/);
  assert.match(await p.locator("#results").innerText(), /Unsupported/);
  await p.keyboard.press("Escape");
  flows.push("Batch metadata duplicate and unsupported type");
  await p.setViewportSize({ width: 844, height: 390 });
  await visit("B", "Editor");
  await act("focus:Title");
  await p.fill("[data-key=heading]", "Mira".repeat(36));
  await p.press("[data-key=heading]", "Tab");
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    0,
  );
  await p.keyboard.press("Control+k");
  assert(await p.locator("dialog").isVisible());
  await p.keyboard.press("Escape");
  flows.push("Landscape long title, command shortcut, Escape");
  assert(!axe.some((x) => x.result.length));
  assert(!errors.length && !checks.some((x) => x.overflow));
} finally {
  let data = { browser: b.version(), checks, errors, axe, perf, flows };
  console.log(
    checks.length,
    checks.filter((x) => x.overflow).slice(0, 6),
    errors.slice(0, 5),
    perf,
    flows,
    axe
      .filter((x) => x.result.length)
      .map((x) => [x.n, x.result.map((y) => y[0])]),
  );
  if (process.env.CAPTURE)
    fs.writeFileSync("docs/results.json", JSON.stringify(data, null, 2));
  await b.close();
  server.kill();
}
