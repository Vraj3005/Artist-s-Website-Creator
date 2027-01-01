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
  const p = await b.newPage({ hasTouch: true, reducedMotion: "reduce" });
  const go = (route) => p.goto(root + "apps/product/?study=1#" + route);
  const act = (a) =>
    p
      .locator('[data-act="' + a + '"]:visible')
      .first()
      .click({ timeout: 8000 });
  let errors = [],
    sizes = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const shot = async (key) => {
    if (process.env.CAPTURE)
      await p.screenshot({ path: "docs/11e/" + key + ".jpg", quality: 80 });
  };
  await go("Start");
  await act("resume");
  await p.waitForSelector(".edition");
  await p.evaluate(() => {
    const s = JSON.parse(localStorage.sedani11e);
    s.chat = Array.from(
      { length: 40 },
      (_, i) =>
        (i % 2 ? "Sedani · " : "You · ") + "Long material note ".repeat(15) + i,
    );
    const originals = s.d.art;
    for (let j = 20; j < 200; j++)
      s.d.art.push({
        ...originals[j % 20],
        n: j,
        id: "study-" + j,
        title: "Work " + j,
      });
    localStorage.sedani11e = JSON.stringify(s);
  });
  await p.reload();
  await p.waitForSelector(".edition");
  for (const w of [320, 390, 560, 768, 1024, 1440, 1920]) {
    await p.setViewportSize({ width: w, height: 850 });
    for (const route of [
      "Discover",
      "Work",
      "Assistant",
      "Review",
      "Templates",
    ]) {
      await go(route);
      await p.waitForFunction(
        (r) => location.hash === "#" + r && document.querySelector("main"),
        route,
      );
      if (route === "Work")
        assert.equal(await p.locator('[data-act^="inspect:"]').count(), 200);
      if (route === "Assistant") {
        await p.locator("textarea").tap();
        await p.keyboard.insertText("Hold this input");
        assert.equal(
          await p.locator("textarea").inputValue(),
          "Hold this input",
        );
        assert(await p.locator("[data-act=menu]").isVisible());
        await act("transcript");
        assert.match(await p.locator("dialog").innerText(), /note 39/);
        await p.keyboard.press("Escape");
      }
      if (route === "Templates") {
        await act("template:0");
        await p.selectOption("[data-key=compare]", { label: "Afterlight" });
        await p.waitForSelector("dialog .e2");
      }
      for (const tone of ["light", "dark"]) {
        const numbers = await p.evaluate(async (t) => {
          document.documentElement.dataset.tone = t;
          await document.fonts.ready;
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
          const dialog = document.querySelector("dialog[open]");
          return [
            document.documentElement.scrollWidth - innerWidth,
            dialog ? dialog.scrollWidth - dialog.clientWidth : 0,
            Array.from((dialog || document).querySelectorAll("button")).filter(
              (b) =>
                b.offsetHeight > 0 &&
                (b.offsetHeight < 24 || b.offsetWidth < 24),
            ).length,
          ];
        }, tone);
        sizes.push({ w, route, tone, numbers });
        if (
          [390, 1440].includes(w) &&
          tone === (w === 390 ? "light" : "dark")
        ) {
          await p.evaluate(() => scrollTo(0, 0));
          await shot(route + w);
        }
      }
      if (route === "Templates") await p.keyboard.press("Escape");
    }
  }
  await go("Edition10");
  await p.waitForSelector("dialog img", { state: "detached" });
  await p.locator("[data-reel]").focus();
  await p.keyboard.press("ArrowRight");
  assert.match(await p.locator(".heroArt").getAttribute("src"), /10-1.webp/);
  await go("Edition11");
  await p.waitForSelector(".e11");
  await p.locator(".e11 .lead button").filter({ hasText: "Next" }).click();
  assert.match(await p.locator(".lead").innerText(), /Dining alcove/);
  console.log(
    "40 messages, 200 works, comparison, keyboard sequence and room navigation",
    sizes.length,
    "observations",
  );
  if (process.env.CAPTURE)
    fs.writeFileSync("docs/11e/sizes.json", JSON.stringify(sizes, null, 2));
  assert.deepEqual(errors, []);
  assert.deepEqual(
    sizes.filter((x) => x.numbers[0] || x.numbers[1]),
    [],
  );
} finally {
  await b.close();
  server.kill();
}
