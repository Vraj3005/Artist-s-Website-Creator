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
for (const op of ["withdraw", "unpublish"])
  test("visitor loses stale release before reload: " + op, async (t) => {
    const ctx = await b.newContext();
    t.after(() => ctx.close());
    const owner = await open(ctx, op === "withdraw" ? "Work" : "Review");
    const visitor = await open(ctx, "Visitor");
    await visitor.waitForSelector('[data-act="inquire:10"]');
    await click(visitor, "inquire:10");
    await visitor.evaluate(() =>
      window.addEventListener("storage", () => (window.observed = true), {
        once: true,
      }),
    );
    if (op === "withdraw") {
      await click(owner, "mark:10");
      await visitor.waitForFunction(() => window.observed);
      await visitor.reload();
      await visitor.waitForSelector('[data-act="inquire:10"]');
      await click(visitor, "inquire:10");
      await visitor.evaluate(() =>
        window.addEventListener("storage", () => (window.observed = true), {
          once: true,
        }),
      );
      await click(owner, "batchPrivate");
    } else {
      await click(owner, "unpublish");
      await click(owner, "takeDown");
    }
    await visitor.waitForFunction(() => window.observed);
    assert.equal(await visitor.locator("dialog[open]").count(), 0);
    assert.equal(await visitor.locator("article.portfolio").count(), 0);
    assert.equal(await visitor.locator("main img").count(), 0);
    await click(visitor, "reload");
    await visitor.waitForSelector("main");
    assert.equal(await visitor.locator('[data-act="inquire:10"]').count(), 0);
  });
for (const op of ["revoke", "logout", "end"])
  test(
    "interrupted " + op + " requires retry then survives reload",
    async (t) => {
      const ctx = await b.newContext();
      t.after(() => ctx.close());
      const p = await open(ctx, "WhatsApp");
      await click(p, "pair");
      const q = await open(ctx, "WhatsApp");
      await click(q, "sample:4");
      await q.waitForSelector("[data-act=confirm]");
      await p.goto(root + "apps/product/#Account");
      await click(p, "offline");
      await click(p, op);
      assert.equal((await state(p)).pair, true);
      assert.match(await p.locator("body").innerText(), /not saved/i);
      await click(p, "retrySecurity");
      await q.waitForSelector("[data-act=reload]");
      assert.equal(await q.locator("[data-act=confirm]").count(), 0);
      assert.equal((await state(p)).releases.length, 1);
      await p.reload();
      await p.waitForSelector("main");
      assert.equal((await state(p)).pair, false);
      assert.equal((await state(p)).auth, op === "revoke");
      await click(q, "reload");
      await q.waitForSelector("main");
      assert.equal(await q.locator("[data-act=confirm]").count(), 0);
    },
  );
test("unsaved owner draft is exportable after another tab unpublishes", async (t) => {
  const ctx = await b.newContext();
  t.after(() => ctx.close());
  const p = await open(ctx, "Account");
  const q = await open(ctx, "Review");
  await click(p, "offline");
  await p.goto(root + "apps/product/#Site");
  await click(p, "dupPage");
  await click(q, "unpublish");
  await click(q, "takeDown");
  // Inspect the real payload before headless Chromium delegates the download.
  await p.evaluate(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => {
      window.exportedJSON = blob.text();
      return create(blob);
    };
  });
  const file = p.waitForEvent("download");
  await click(p, "export");
  assert.equal((await file).suggestedFilename(), "studio.json");
  const downloaded = JSON.parse(await p.evaluate(() => window.exportedJSON));
  assert.equal(downloaded.d.pages.length, 5);
  assert.equal((await state(q)).d.pages.length, 4);
  assert.equal((await state(q)).live, null);
});
