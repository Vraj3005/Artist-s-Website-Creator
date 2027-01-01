import { chromium } from "playwright-core";
import c from "@sparticuz/chromium";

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
import { test, after } from "node:test";
after(async () => {
  await b.close();
  server.kill();
});
const open = async (ctx, route) => {
  const p = await ctx.newPage();
  p.setDefaultTimeout(5000);
  await p.goto(root + "apps/product/#" + route);
  await p.waitForSelector("main");
  return p;
};
const click = (p, k) =>
  p
    .locator('[data-act="' + k + '"]:visible')
    .first()
    .click();
const state = (p) => p.evaluate(() => JSON.parse(localStorage.sedani11c));
async function settings(p, k) {
  await p.check("[name=" + k + "]");
  await p.click("[data-form=settings] .solid");
}
for (const [k, msg] of [
  ["private", "This site is unavailable."],
  ["password", "Password required"],
]) {
  test(k + " gate agrees with visitor", async () => {
    const p = await open(b, "Settings");
    await settings(p, k);
    await p.goto(root + "apps/product/#Visitor");
    await p.getByText(msg, { exact: false }).first().waitFor();
    await p.goto(root + "apps/product/#Assistant");
    await click(p, "publicScope");
    const scope = p.locator("dialog[open]");
    assert.ok((await scope.innerText()).includes(msg), "gate missing");
    assert.equal(await scope.locator("article,img,.exposure").count(), 0);
    await p.close();
  });
}
test("recover displaced through History after refresh", async () => {
  const p = await open(b, "Settings");
  await p.fill("[name=name]", "New portfolio");
  await p.click("[data-form=settings] .solid");
  const before = await state(p);
  await p.goto(root + "apps/product/#History");
  await click(p, "restore:0");
  await click(p, "restoreNow:0");
  await p.reload();
  assert.deepEqual((await state(p)).displaced, before.d);
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await click(p, "displaced");
  assert.deepEqual(errs, []);
  await p
    .locator("dialog[open]")
    .getByText(/New portfolio/)
    .first()
    .waitFor();
  await click(p, "restoreNow:-1");
  await p.reload();
  const after = await state(p);
  assert.deepEqual(after.d, before.d);
  assert.deepEqual(after.live, before.live);
  assert.deepEqual(after.releases, before.releases);
  await p.close();
});
test("phone review excludes private upload fields and keeps exact release", async () => {
  const p = await open(b, "Work");
  await click(p, "upload");
  await p
    .locator("#files")
    .setInputFiles({
      name: "undisclosed.webp",
      mimeType: "image/webp",
      buffer: (await import("node:fs")).readFileSync(
        "apps/product/plates/1-2.webp",
      ),
    });
  await p.waitForSelector('[data-act="inspect:20"]');
  await p.keyboard.press("Escape");
  const before = await state(p);
  assert.equal(before.d.art[20].visibility, "private");
  await p.goto(root + "apps/product/#WhatsApp");
  await click(p, "pair");
  await click(p, "sample:4");
  await p.waitForSelector("[data-act=confirm]");
  const review = await p.locator("body").innerText();
  assert.ok(
    !review.includes("undisclosed.webp") &&
      !review.includes(before.d.art[20].src),
    "upload metadata exposed",
  );
  await click(p, "confirm");
  assert.deepEqual((await state(p)).live, before.d);
  await p.close();
});
