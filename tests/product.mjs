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
const appUrl = root + "apps/product/",
  checks = [],
  flows = [],
  errors = [],
  scans = [],
  perf = [];
const ctx = await b.newContext({ hasTouch: true, reducedMotion: "reduce" }),
  p = await ctx.newPage();
p.setDefaultTimeout(Number(process.env.UI_TIMEOUT_MS || 12000));
p.on("pageerror", (e) => errors.push(e.message));
const pick = (a, q = p) => q.locator('[data-act="' + a + '"]:visible').first();
const act = async (a, q = p) => {
  await pick(a, q).click();
};
const goto = async (n, q = p) => {
  await q.goto(appUrl + "#" + n);
  await q.waitForFunction(
    (n) => location.hash === "#" + n && document.querySelector("main"),
    n,
  );
  await q.evaluate(
    () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
};
const sub = (k) =>
  p.locator('form[data-form="' + k + '"] button.solid').click();
const read = (q = p) => q.evaluate(() => JSON.parse(localStorage.sedani11c));
const shot = async (n) => {
  if (process.env.CAPTURE)
    await p.screenshot({ path: "docs/11c/" + n + ".jpg", quality: 88 });
};
try {
  await goto("Home");
  await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  for (let w of [1440, 390, 320, 768, 1024, 1920]) {
    await p.setViewportSize({ width: w, height: w < 500 ? 844 : 960 });
    for (let n of [
      "Home",
      "Work",
      "Site",
      "Inbox",
      "Assistant",
      "WhatsApp",
      "Templates",
      "Analytics",
      "Plan",
      "Account",
      "Domains",
      "Collections",
      "Visitor",
      "Support",
      "Connections",
      "Settings",
      "Staff",
      "Setup",
      "Review",
      "History",
      "Start",
    ]) {
      await goto(n);
      let ov = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      checks.push([w, n, ov]);
      if (w === 1440 || w === 390) await shot(n + w);
      if (w === 1440) {
        for (let mode of ["dark", "light"]) {
          let violations = await p.evaluate(async (mode) => {
            document.documentElement.dataset.tone = mode;
            return (
              await axe.run({
                runOnly: {
                  type: "tag",
                  values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
                },
              })
            ).violations.map((x) => [
              x.id,
              x.nodes.map((i) => i.target).slice(0, 2),
            ]);
          }, mode);
          scans.push({ mode, n, violations });
        }
      }
    }
    await goto("Home");
    await pick("go:Work").tap();
    await p.waitForSelector("#sheet");
    await pick("go:Inbox").tap();
    await p.waitForSelector("#messages");
  }
  for (let j = 0; j < 2; j++) {
    await goto("Home");
    await p.reload();
    await p.waitForSelector(".portfolio");
    perf.push(
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((i) => i.decode()));
        return [
          performance.now(),
          performance
            .getEntriesByType("resource")
            .reduce(
              (s, x) => s + x.decodedBodySize,
              performance.getEntriesByType("navigation")[0].decodedBodySize,
            ),
        ];
      }),
    );
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await goto("Start");
  await act("signup");
  await sub("access");
  assert(await p.locator("[name=terms]").evaluate((t) => !t.validity.valid));
  await p.check("[name=terms]");
  await sub("access");
  await act("verified");
  await p.fill("[name=name]", "Lena Doe");
  await sub("setup");
  await act("sample:0");
  await act("direction:1");
  await p.waitForSelector("[data-act=apply]");
  await act("sample:1");
  await p.waitForSelector("[data-act=apply]");
  await p.waitForFunction(
    () => JSON.parse(localStorage.sedani11c).proposal.m.bg === "#1c2522",
  );
  await act("sample:2");
  await p.waitForFunction(
    () =>
      JSON.parse(localStorage.sedani11c).proposal.m.font === "News" &&
      JSON.parse(localStorage.sedani11c).proposal.m.ownFont === true,
  );
  await act("sample:3");
  await p.waitForFunction(
    () =>
      JSON.parse(localStorage.sedani11c).proposal.m.pages[0].items[0].type ===
      "Gallery",
  );
  await act("apply");
  await act("sample:4");
  await act("confirm");
  assert.equal((await read()).live.name, "Lena Doe");
  flows.push("Mobile consent, onboard, multi-turn draft, release");
  await act("go:Work");
  await act("upload");
  await p
    .locator("#files")
    .setInputFiles([
      "prototypes/phase-11a2/site/art/M01.jpg",
      "prototypes/phase-11a2/site/art/M01.jpg",
    ]);
  await p.waitForSelector('[data-act="inspect:20"]');
  assert.equal((await read()).d.art.length, 21);
  await p.keyboard.press("Escape");
  await p.reload();
  await act("mark:2");
  await act("go:Collections");
  await p.fill("[name=name]", "New light");
  await sub("collection");
  assert.deepEqual((await read()).d.groups.at(-1).ids, [2]);
  flows.push("Image intake, duplicate, reload, collection");
  await goto("Site");
  await act("addPage");
  await p.fill("dialog [name=name]", "New Page");
  await sub("addPage");
  await act("library");
  await act("section:Text");
  await p.fill("[name=text]", "Long ".repeat(35));
  await sub("local");
  await act("dupPage");
  let m = (await read()).d;
  assert.notEqual(m.pages.at(-1).items[0].id, m.pages.at(-2).items[0].id);
  await act("lock");
  await act("remove");
  assert((await read()).d.pages.at(-1).items.length === 1);
  await act("undo");
  await act("redo");
  flows.push("Page, section, duplication, lock and history");
  await goto("Templates");
  await act("template:2");
  await act("compact");
  await act("use");
  assert.equal((await read()).d.theme, 2);
  await act("undo");
  assert.equal((await read()).d.theme, 1);
  flows.push("Template switch and restore");
  await goto("Domains");
  await sub("domain");
  await act("dnsFail");
  await act("verify");
  assert((await read()).domain);
  flows.push("DNS recovery");
  await goto("WhatsApp");
  await act("pair");
  await act("sample:5");
  await act("correct");
  await p.waitForFunction(
    () =>
      JSON.parse(localStorage.sedani11c).proposal.m.pages[0].items.find(
        (x) => x.type === "Image",
      ).art === 3,
  );
  await act("apply");
  await act("sample:4");
  await act("expire");
  await act("confirm");
  assert.equal((await read()).releases.length, 2);
  await act("sample:4");
  await act("fail");
  assert.equal((await read()).releases.length, 2);
  await act("sample:4");
  await p.waitForSelector("[data-act=confirm]");
  await shot("inline");
  for (let j = 0; j < 2; j++) {
    await p.fill("textarea", "Yes, publish");
    await p.press("textarea", "Enter");
  }
  assert.equal((await read()).releases.length, 3);
  await act("revoke");
  assert.equal(await p.locator("textarea").count(), 0);
  flows.push(
    "WhatsApp correction, expiry, activation failure, receipt, replay and revoke",
  );
  await goto("Visitor");
  await act("inquire:10");
  await p.fill("[name=message]", "Available?");
  await sub("contact:10");
  await goto("Inbox");
  await act("thread:0");
  await p.fill("[name=reply]", "Yes");
  await p.check("[name=fail]");
  await sub("reply");
  await sub("reply");
  assert.deepEqual((await read()).inbox[0].messages, [
    "Available?",
    "Mira · Yes",
  ]);
  flows.push("Visitor to Inbox with failed reply and retry");
  await goto("Work");
  await act("mark:10");
  await act("batchPrivate");
  await goto("History");
  await act("restore:1");
  await act("restoreNow:1");
  assert.equal((await read()).d.art[10].visibility, "private");
  await goto("Visitor");
  assert.equal(await p.locator('[data-act="inquire:10"]').count(), 0);
  flows.push("Withdrawal survives release restore");
  await goto("Connections");
  await act("grant");
  await act("read");
  await act("disconnect");
  await act("read");
  assert.equal((await read()).activity[0], "Access denied");
  flows.push("Scoped read and revoke");
  await goto("Account");
  await act("viewer");
  await goto("Site");
  let rev = (await read()).rev;
  await act("dupPage");
  assert.equal((await read()).rev, rev);
  await goto("Account");
  await act("viewer");
  await act("offline");
  await goto("Site");
  await act("dupPage");
  assert.equal((await read()).rev, rev);
  await act("retrySave");
  assert.equal((await read()).rev, rev + 1);
  flows.push("Viewer denial and unsaved recovery");
  await goto("Support");
  await p.fill("[name=body]", "Help");
  await sub("case");
  await goto("Staff");
  await act("staff:Support");
  await act("resolve:0");
  assert.equal((await read()).tickets[0].state, "Resolved");
  flows.push("Support handoff");
  await goto("Analytics");
  await p.selectOption("[data-key=period]", "Low");
  assert.match(await p.locator("main").innerText(), /Too little/);
  await goto("Plan");
  await act("decline");
  assert((await read()).paymentFailed);
  await act("retryPay");
  assert(!(await read()).paymentFailed);
  flows.push("Low data and payment recovery");
  await goto("Assistant");
  await act("sample:0");
  await p.waitForSelector("progress");
  await act("interrupt");
  await act("retry");
  await pick("direction:1").waitFor();
  flows.push("Interrupted assistant and retry");
  const q = await p.context().newPage();
  await goto("Site", q);
  await goto("Site");
  await act("dupPage");
  await q.waitForSelector("[data-act=reload]", { timeout: 3500 });
  await act("reload", q);
  await q.waitForSelector(".portfolio");
  await q.close();
  flows.push("Independent tab stale draft and reload");
  let other = await b.newPage();
  await goto("Home", other);
  assert.match(await other.locator("main").innerText(), /Mira Vale/);
  await other.close();
  flows.push("Independent browser context");
  assert(
    !errors.length &&
      !checks.some((x) => x[2]) &&
      !scans.some((x) => x.violations.length),
  );
} finally {
  let data = { checks, errors, flows, scans, perf, version: b.version() };
  console.log(
    JSON.stringify({
      ov: checks.filter((x) => x[2]),
      errors,
      flows,
      axe: scans.filter((x) => x.violations.length),
      perf,
    }).slice(0, 1800),
  );
  if (process.env.CAPTURE)
    fs.writeFileSync("docs/11c/results.json", JSON.stringify(data, null, 2));
  await b.close();
  server.kill();
}
