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
  const p = await b.newPage({
    viewport: { width: 320, height: 795 },
    reducedMotion: "reduce",
  });
  await p.goto(root + "apps/product/#Templates");
  await p.waitForSelector("#catalog button");
  await p.click('[data-act="star:0"]');
  await p.click('[data-act="template:0"]');
  await p.selectOption("[data-key=compare]", { label: "Afterlight" });
  assert.equal(await p.locator("dialog article").count(), 2);
  await p.click("[data-act=tablet]");
  await p.click("[data-act=compact]");
  await p.click("[data-act=close]");
  await p.goto(root + "apps/product/#Site");
  await p.selectOption("[name=navStyle]", "Center");
  await p.selectOption("[name=margin]", "8");
  await p.selectOption("[name=speed]", "0");
  await p.locator("[data-form=styles] .solid").click();
  const content = await p.evaluate(() => JSON.parse(localStorage.sedani11c).d);
  assert.deepEqual(
    [content.margin, content.speed, content.navStyle],
    [8, 0, "Center"],
  );
  await p.goto(root + "apps/product/#Templates");
  await p.waitForSelector("#catalog button");
  const checks = await p.evaluate(async () => {
    const { reader } = await import("./editions.js");
    let count = 0;
    const m = JSON.parse(localStorage.sedani11c).d;
    const box = document.querySelector("main");
    const instance = reader(
      (a) => a.visibility === "public",
      (a) => a.src,
    );
    for (let k = 0; k < 12; k++) {
      m.theme = k;
      m.art[10].title = "Horizon".repeat(65);
      m.pages[2].items[0].text = "A".repeat(600);
      for (let n of [0, 1, 8]) {
        m.groups[1].ids = Array.from({ length: n }, (_, i) => i + 10);
        m.groups[0].ids = [];
        m.art[10].visibility = n ? "public" : "private";
        m.art[10].src =
          "data:image/svg+xml," +
          encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="' +
              (n === 1 ? 1200 : 12) +
              '" height="' +
              (n === 1 ? 12 : 1200) +
              '"><rect width="100%" height="100%"/></svg>',
          );
        box.innerHTML = instance.view(m);
        if (!n && box.querySelector("img")) throw Error("Unexpected image");
        if (n) {
          const img = box.querySelector(".heroArt");
          await img.decode();
          if (
            getComputedStyle(img).objectFit !== "contain" ||
            img.naturalWidth !== (n === 1 ? 1200 : 12)
          )
            throw Error("Unintended crop");
          if (
            getComputedStyle(box.querySelector(".lead")).animationName !==
            "none"
          )
            throw Error("Motion on");
        }
        if (document.documentElement.scrollWidth > innerWidth)
          throw Error("Viewport overflow");
        box.innerHTML = instance.view(m, { page: 2 });
        if (!box.innerText.includes("A".repeat(600)))
          throw Error("Text changed");
        count++;
      }
    }
    return count;
  });
  assert.equal(checks, 36);
  console.log(
    "Comparison, customization, 36 narrow empty / extreme image and long content checks passed",
  );
} finally {
  await b.close();
  server.kill();
}
