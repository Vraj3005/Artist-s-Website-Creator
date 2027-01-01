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
const start = root + "prototypes/phase-11a2/site/a.html?study=1",
  lab = root + "apps/product/?study=1#",
  stats = [],
  errors = [];

try {
  for (const path of ["Conversation", "Templates", "Blank", "Upload"]) {
    const p = await b.newPage({
      hasTouch: true,
      viewport: { width: path === "Conversation" ? 390 : 1440, height: 890 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => errors.push(e.message));
    const act = async (k) =>
      ((await p.locator("dialog[open]").count()) ? p.locator("dialog") : p)
        .locator('[data-act="' + k + '"]:visible')
        .first()
        .click();
    const sub = (k) => p.locator('[data-form="' + k + '"] .solid').click();
    const state = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("sedani11e")));

    const ask = async (text) => {
      await p.fill("textarea", text);
      await p.press("textarea", "Enter");
      await p.waitForFunction(() => !document.querySelector("progress"));
    };
    await p.goto(start);
    await p.locator(".prompt input").press("Enter");
    await p.locator("#enter").click();
    await act("go:Discover");
    await p.waitForSelector("#catalog a");
    assert.equal(await p.locator("#catalog a").count(), 12);
    await p.locator('a[href="#Edition2"]').click();
    await p.locator(".mount").click();
    await p.waitForSelector(".detail");
    await p.locator('a[href="#Start"]').click();
    await act("signup");
    await p.check("[name=terms]");
    await sub("access");
    await act("verified");
    await p.waitForSelector("[name=disc]");
    const t0 = Date.now();
    await p.selectOption("[name=path]", path);
    await sub("setup");
    let s = await state();
    assert.deepEqual(
      [s.d.art.length, s.d.groups.length, s.d.pages.length, s.live],
      [20, 2, path === "Blank" ? 1 : 4, null],
    );
    if (path === "Templates") {
      await act("template:9");
      await act("use");
      assert.equal((await state()).d.theme, 9);
    }
    if (path === "Blank") {
      await act("library");
      await act("section:Text");
      await p.fill("[name=text]", "New start");
      await sub("local");
      assert.equal((await state()).d.pages[0].items[0].text, "New start");
    }
    if (path === "Upload" || path === "Conversation") {
      if (path === "Conversation") await act("go:Work");
      await act("upload");
      await p.locator("#files").setInputFiles("apps/product/plates/1-2.webp");
      await p.waitForSelector('[data-act="inspect:20"]');
      assert.equal((await state()).d.art[20].visibility, "private");
      await p.keyboard.press("Escape");
      await act("mark:3");
      await act("go:Collections");
      await p.fill("[name=name]", "Summer");
      await sub("collection");
      assert.deepEqual((await state()).d.groups.at(-1).ids, [3]);
    }
    if (path === "Conversation") {
      await act("menu");
      await act("go:Assistant");
      await ask("Create my entire portfolio from these paintings.");
      await act("direction:1");
      await act("compare");
      await p.keyboard.press("Escape");
      await act("apply");
      await ask("Make the homepage more cinematic.");
      await act("reject");
      await act("go:Site");
      await p.selectOption("[data-key=width]", "Mobile");
      await act("readDraft");
      await p.keyboard.press("Escape");
      await p.selectOption("[data-key=width]", "Desktop");
      await p.fill("[name=footer]", "Mira Vale • Paintings");
      await sub("styles");
    }
    await act("go:Review");
    await act("request");
    await p.waitForSelector("[data-act=confirm]");
    assert.equal((await state()).live, null);
    await act("confirm");
    const first = await state();
    assert.deepEqual(first.live, first.d);
    console.log(path, "publication", Date.now() - t0, "ms");
    if (path === "Conversation") {
      await act("go:Visitor");
      await act("inquire:10");
      await p.fill("[name=message]", "Print sizes?");
      await sub("contact:10");
      await act("go:Inbox");
      await act("thread:0");
      assert.equal((await state()).inbox[0].artist, 10);
      await act("menu");
      await act("go:Analytics");
      await p.waitForSelector("[data-key=period]");
      await act("menu");
      await act("go:WhatsApp");
      await act("pair");
      assert.equal(await p.locator('.transcript img[src^="blob:"]').count(), 0);
      const remote = Date.now();
      await act("sample:5");
      await act("correct");
      await p.waitForFunction(
        () =>
          JSON.parse(localStorage.getItem("sedani11e")).proposal?.m.pages[0]
            .items[0].art === 3,
      );
      await act("compare");
      await p.keyboard.press("Escape");
      await act("apply");
      await act("sample:4");
      await p.waitForSelector("[data-act=confirm]");
      await ask("Yes, publish");
      const second = await state();
      assert.equal(second.live.pages[0].items[0].art, 3);
      console.log("remote publication", Date.now() - remote, "ms");
      await act("duplicate");
      await act("compressed");
      await act("sample:4");
      await p.waitForSelector("[data-act=confirm]");
      await act("delayed");
      await ask("Yes, publish");
      assert.equal((await state()).releases.length, 2);
      await act("restore:1");
      await act("restoreNow:1");
      const restored = await state();
      assert.deepEqual(restored.d, first.d);
      assert.deepEqual(restored.live, second.live);
      assert.deepEqual(restored.displaced, second.d);
      await p.reload();
      await p.waitForSelector("textarea");
      assert.deepEqual((await state()).d, first.d);
      await act("sample:5");
      await p.waitForSelector("[data-act=apply]");
      await act("conflict");
      await act("apply");
      assert.equal((await state()).proposal.rev + 1, (await state()).rev);
      await act("revoke");
      assert.equal(await p.locator("textarea").count(), 0);
      assert.deepEqual((await state()).live, second.live);
      console.log(
        "visitor, inquiry, analytics, correction, duplicate, delay, recovery, conflict and revocation passed",
      );
    }
    await act("menu");
    await act("resetStudy");
    await act("clearStudy");
    await p.waitForSelector("[data-act=signup]");
    assert.equal(await state(), null);
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  server.kill();
}
