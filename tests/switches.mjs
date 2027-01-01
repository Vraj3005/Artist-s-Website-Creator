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
  const page = await b.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(root + "apps/product/#Templates");
  await page.waitForSelector("#catalog button");
  await page.click('[data-act="star:0"]');
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.sedani11c);
    if (s.d.art.length !== 20) throw Error("Need 20 originals");
    s.d.typeLock = true;
    s.d.font = "Georgia";
    s.d.bg = "#faebcd";
    Object.assign(s.d.pages[0].items[0], { lock: true, x: 15, y: 87 });
    s.d.art[11].visibility = "private";
    s.d.art[12].rights = "Withdrawn";
    s.d.pages[2].items[0].text = "Biography".repeat(110);
    s.d.art[10].title = "Long title ".repeat(25);
    localStorage.sedani11c = JSON.stringify(s);
  });
  await page.reload();
  await page.waitForSelector("#catalog button");
  let result = await page.evaluate(() => {
    const read = () => JSON.parse(localStorage.sedani11c),
      click = (x) => document.querySelector('[data-act="' + x + '"]').click();
    let baseline = read(),
      count = 0;
    const same = (a, b) => {
      if (JSON.stringify(a) !== JSON.stringify(b))
        throw Error("Preservation failed " + count);
    };
    function apply(i) {
      const old = read(),
        raw = localStorage.sedani11c;
      click("template:" + i);
      if (
        document.querySelector(
          'dialog img[src*="M12."],dialog img[src*="M13."]',
        )
      )
        throw Error("Disclosure");
      if (!document.querySelector("dialog .e" + i))
        throw Error("Missing preview");
      click("close");
      same(raw, localStorage.sedani11c);
      click("template:" + i);
      click("use");
      const s = read();
      same(s.d, { ...baseline.d, theme: i });
      same(s.live, baseline.live);
      same(s.inbox, baseline.inbox);
      same(s.published, baseline.published);
      same(s.history[0], old.d);
      same(s.rev, old.rev + 1);
    }
    for (let i = 0; i < 12; i++) {
      apply(i);
      for (let j = 0; j < 12; j++)
        if (j !== i) {
          apply(j);
          apply(i);
          count++;
        }
    }
    return count;
  });
  assert.equal(result, 132);
  console.log(
    "132 directed transitions and returns, 276 Apply and 276 Cancel checks",
  );
  await page.goto(root + "apps/product/#Assistant");
  async function ask(text) {
    await page.fill("textarea[name=text]", text);
    await page.press("textarea[name=text]", "Enter");
    await page.waitForSelector("[data-act=apply]", { timeout: 6000 });
    return page.evaluate(() => JSON.parse(localStorage.sedani11c).proposal.m);
  }
  let m = await ask("Switch to Afterlight but keep my typography");
  assert.equal(m.font, "Georgia");
  assert.equal(m.theme, 2);
  await page.click("[data-act=reject]");
  m = await ask("Make my website feel like a luxury fashion magazine");
  assert.equal(m.theme, 3);
  await page.click("[data-act=reject]");
  m = await ask("Remove all animations");
  assert.equal(m.low, true);
  await page.click("[data-act=reject]");
  await page.goto(root + "apps/product/#WhatsApp");
  await page.click("[data-act=pair]");
  await page.click('[data-act="brief:0"]');
  await page.click('[data-act="direction:1"]');
  await page.waitForSelector("[data-act=apply]");
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.sedani11c).proposal.m.theme,
    ),
    4,
  );
  await page.click("[data-act=apply]");
  await page.goto(root + "apps/product/#Visitor");
  await page.waitForSelector(".edition");
  assert.equal(
    await page
      .locator('article img[src*="M12."],article img[src*="M13."]')
      .count(),
    0,
  );
  assert.deepEqual(errors, []);
  console.log(
    "3 scripted studio proposals, paired chat choice and visitor restrictions passed",
  );
} finally {
  await b.close();
  server.kill();
}
