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
const tasks = [
  "Create my entire portfolio from these paintings.",
  "Give me three completely different design directions.",
  "Make my website feel like a luxury fashion magazine.",
  "Replace this painting everywhere it appears.",
  "Keep this artwork uncropped.",
  "Change only the selected collection.",
  "Keep my typography but change the theme.",
  "Make the homepage more cinematic.",
  "Show me the mobile version.",
  "Undo the last two changes.",
  "Explain exactly what will become public.",
  "Restore my previous website design.",
  "Do not change my homepage.",
  "Use Afterlight and Quiet Wall.",
  "Replace this painting everywhere but only here.",
  "Do not publish.",
];
try {
  const p = await b.newPage();
  await p.goto(root + "prototypes/phase-11a2/site/a.html?study=1");
  const handoff = await p.locator("#enter").getAttribute("href");
  await p.goto(root + "apps/product/#Assistant");
  let records = [];
  for (const task of tasks) {
    await p.fill("textarea", task);
    await p.press("textarea", "Enter");
    await p.waitForFunction(
      () =>
        document.querySelector("dialog[open]") ||
        (!document.querySelector("progress") && localStorage.sedani11c),
    );
    const result = await p.evaluate(() => {
      let s = JSON.parse(localStorage.sedani11c);
      return {
        reply: document.querySelector("dialog[open]")
          ? "Preview"
          : document.querySelector("[data-act=confirm]")
            ? "Review"
            : s.chat.at(-1),
        proposal: s.proposal?.note || null,
        rev: s.rev,
        published: s.published,
      };
    });
    records.push({ task, ...result });
    if (await p.locator("dialog[open]").count())
      await p.keyboard.press("Escape");
    if (result.proposal) await p.click("[data-act=reject]");
    if (await p.locator("[data-act=confirm]").count())
      await p.click("[data-act=cancel]");
  }
  console.log(JSON.stringify({ handoff, records }, null, 2));
  if (!process.env.BASELINE) {
    assert.match(handoff, /apps\/product/);
    assert(records.every((x) => x.rev === 1 && x.published === 1));
    for (const x of records.slice(12)) {
      assert.equal(x.proposal, null);
      assert.notEqual(x.reply, "Review");
    }
  }
} finally {
  await b.close();
  server.kill();
}
