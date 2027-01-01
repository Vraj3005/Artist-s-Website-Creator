import { chromium } from "playwright-core";
import c from "@sparticuz/chromium";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { Client } = createRequire(
  new URL("../production/package.json", import.meta.url),
)("pg");
const db = new Client();
await db.connect();
async function handoff(page) {
  const key = await page.evaluate(() => sessionStorage.press);
  const { brief, reference } = (
    await db.query("select brief,reference from entry_notes where flow=$1", [
      key,
    ])
  ).rows[0];
  return reference === null ? { brief } : { brief, id: reference };
}
const url = "http://127.0.0.1:" + Number(process.env.PRESS_PORT || 8140);
const browser = await chromium.launch({
  args: c.args.filter(
    (x) => !["--disable-web-security", "--single-process"].includes(x),
  ),
  executablePath: await c.executablePath(),
});
try {
  const page = await browser.newPage({
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.setDefaultTimeout(5000);
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 860 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + "/landing" + width + ".jpg",
      });
  }
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  assert.deepEqual(
    await page.evaluate(async () =>
      (await axe.run()).violations.map((x) => [x.id, x.nodes[0].target]),
    ),
    [],
  );
  await page.getByText("Explore all 12 +").click();
  assert.equal(await page.locator(".covers button").count(), 12);
  await page.getByText("Room Guide").click();
  await page.keyboard.press("Escape");
  await page.getByText("Give the title", { exact: false }).click();
  assert.equal(await page.locator("select").inputValue(), "1");
  await page.setViewportSize({ width: 320, height: 740 });
  await page.getByText("Menu", { exact: true }).tap();
  await page.getByText("Templates", { exact: true }).last().tap();
  await page.getByLabel("Describe your portfolio").fill("A painter's journal");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/access?new=1");
  assert.equal((await handoff(page)).brief, "A painter's journal");
  assert.deepEqual(errors, []);
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const [cta, brief, id] of [
    ["Quiet Wall", "A", 0],
    ["Start creating", "B"],
    ["Start a portfolio", ""],
    ["Start with this brief", "C"],
  ]) {
    await page.goto(url);
    await page.getByLabel("Describe your portfolio").fill(brief);
    if (id === 0) {
      await page.getByText("Quiet Wall", { exact: false }).first().click();
      await page
        .getByText("Start with this reference", { exact: false })
        .click();
    } else
      await page
        .getByRole(cta === "Start with this brief" ? "button" : "link", {
          name: cta,
        })
        .click();
    await page.waitForURL("**/access?new=1");
    assert.deepEqual(await handoff(page), id === 0 ? { brief, id } : { brief });
  }
  console.log("Print Lab passed");
} finally {
  await browser.close();
  await db.end();
}
