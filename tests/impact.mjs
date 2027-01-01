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
import { test, after } from "node:test";
after(async () => {
  await b.close();
  server.kill();
});
const app = async (t) => {
  const p = await b.newPage();
  t.after(() => p.close());
  const go = async (route) => {
    await p.goto(root + "apps/product/#" + route);
    await p.waitForFunction(
      (r) => location.hash === "#" + r && document.querySelector("main"),
      route,
    );
  };
  const click = (a) =>
    p
      .locator('[data-act="' + a + '"]:visible')
      .first()
      .click({ timeout: 5000 });
  const state = () => p.evaluate(() => JSON.parse(localStorage.sedani11c));
  const use = async (i) => {
    await go("Templates");
    await click("template:" + i);
    await click("use");
  };
  return { p, go, click, state, use };
};
test("Quiet Wall selector and replacement list agree", async (t) => {
  const { p, go, click } = await app(t);
  await go("Visitor");
  for (let i = 0; i < 10; i++)
    await p.locator(".lead button").filter({ hasText: "Next" }).click();
  assert.match(await p.locator(".heroArt").getAttribute("src"), /M01.jpg/);
  await go("Work");
  await click("inspect:0");
  await click("replace");
  const labels = await p.locator("dialog").innerText();
  assert.match(labels, /Work \/ Gallery 2/);
  assert.match(labels, /Home \/ Image 1/);
});
for (const custom of [false, true])
  test(
    "Footer edit respects " +
      (custom
        ? "explicit palette and locked font"
        : "inherited palette and type"),
    async (t) => {
      const { p, go, use, state, click } = await app(t);
      await use(2);
      const live = (await state()).live;
      await go("Site");
      const form = p.locator("[data-form=styles]");
      await form.locator("[name=footer]").fill("New footer");
      if (custom) {
        await form.locator("[name=font]").selectOption("Georgia");
        await form.locator("[name=lock]").check();
        await form.locator("[name=bg]").fill("#432012");
      }
      await form.locator("button.solid").click();
      const old = (await state()).d;
      await use(0);
      await go("Site");
      assert.equal(
        await form.locator("[name=font]").inputValue(),
        custom ? "Georgia" : "News",
      );
      assert.equal(
        await form.locator("[name=bg]").inputValue(),
        custom ? "#432012" : "#fcfaf4",
      );
      assert.equal(
        await form.locator("[name=fg]").inputValue(),
        custom ? "#f7efe2" : "#2c251e",
      );
      assert.equal(await form.locator("[name=lock]").isChecked(), custom);
      await click("undo");
      assert.deepEqual((await state()).d, old);
      assert.deepEqual((await state()).live, live);
    },
  );
