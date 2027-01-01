import { chromium } from "playwright-core";
import c from "@sparticuz/chromium";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import { createRequire } from "node:module";
const { tsImport } = createRequire(
  new URL("../production/package.json", import.meta.url),
)("tsx/esm/api");
process.env.SEDANI_LOCAL_LOGIN = "enabled";
const { issue } = await tsImport(
  "../production/src/identity.ts",
  import.meta.url,
);
const { connect } = await tsImport(
  "../production/src/database.ts",
  import.meta.url,
);
const db = connect();
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "8177"],
  { cwd: "production", stdio: "inherit" },
);
const url = "http://127.0.0.1:8177";
let b;
try {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error("Server failed");
    try {
      await fetch(url);
      break;
    } catch {
      await wait(100);
    }
  }
  b = await chromium.launch({
    args: c.args.filter(
      (x) => !["--disable-web-security", "--single-process"].includes(x),
    ),
    executablePath: await c.executablePath(),
  });
  const page = await (
    await b.newContext({ hasTouch: true, reducedMotion: "reduce" })
  ).newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  if (process.env.TEMPLATE_TEST) {
    const {templates}=await import("./templates.mjs");
    await templates(page,url,await issue(db,"prints"+crypto.randomUUID().replace(/[^a-f]/g,"")));
    assert.deepEqual(errors,[]);
  }else await exerciseConnected();
  async function exerciseConnected(){
  await page.goto(url);
  await page.getByLabel("Describe your portfolio").fill("An alpine exhibition");
  await page.getByText("Afterlight").first().click();
  await page.getByText("Start with this reference").click();
  await page
    .getByLabel("Local one-time code")
    .fill(
      await issue(db, "studio" + crypto.randomUUID().replace(/[^a-f]/g, "")),
    );
  await page.getByText("Enter studio").click();
  await page.getByText("Start or resume").click();
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 820 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + "/setup" + width + ".jpg",
      });
  }
  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByLabel("Artist or studio name").fill("June North");
  await page.getByText("Continue →").tap();
  assert.equal(
    await page.getByLabel("Creative brief").inputValue(),
    "An alpine exhibition",
  );
  assert.equal(await page.getByLabel("Design reference").inputValue(), "2");
  await page.getByText("Save and exit").click();
  await page.getByText("Start or resume").click();
  assert.equal(
    await page.getByLabel("Creative brief").inputValue(),
    "An alpine exhibition",
  );
  await page.getByText("Continue →").click();
  await page.getByText("Sample · Three").click();
  await page.getByText("Review draft").click();
  await page.getByText("Create private draft").click();
  await page.waitForURL("**/canvas?w=**");
  await page.reload();
  await page.locator(".folio").getByText("June North").first().waitFor();
  assert.equal(await page.locator(".folio img").count(), 3);
  const hit = async (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const see = async (str) =>
    page.getByText(str, { exact: false }).first().waitFor();
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  for (const view of [
    "Home",
    "Work",
    "Templates",
    "Preview",
    "Settings",
    "Inbox",
    "Site",
  ]) {
    await page.locator(".studioNav").getByText(view, { exact: true }).click();
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 820 });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
        view + " " + width,
      );
      if (process.env.SHOTS && [390, 1440].includes(width))
        await page.screenshot({
          path: process.env.SHOTS + "/" + view + width + ".jpg",
        });
    }
    const issues = await page.evaluate(async () =>
      (await axe.run()).violations.map((v) => [v.id, v.nodes[0].target]),
    );
    console.log(view, issues);
    assert.deepEqual(issues, []);
  }
  const note = "Unsent artist note";
  const draftNote = page.getByLabel("Describe a change");
  await draftNote.fill(note);
  await hit("Home");
  await hit("Check mobile layout");
  const narrow = await page.locator(".narrow").count();
  assert.ok(await page.locator(".sheet").evaluate((e) => e.clientWidth <= 375));
  if (narrow) {
    await hit("Desktop width");
    await hit("Mobile width");
    await hit("Desktop width");
  }
  await page.locator("input[name=command]").fill("Use a light background");
  await hit("Review instruction →");
  await hit("Reject");
  await see("Discarded");
  const afterReject = await draftNote.inputValue();
  await hit("Use a light background");
  await hit("Reject");
  await see("Discarded");
  const afterSuggestion = await draftNote.inputValue();
  async function compareSurface(fit, point) {
    const samples = [];
    for (const room of ["Site", "Home", "Preview"]) {
      await page.locator(".studioNav").getByText(room, { exact: true }).click();
      const row = [];
      for (const width of [375, 640]) {
        const result = await page
          .locator(".sheet")
          .evaluate(async (root, width) => {
            root.style.width = width + "px";
            const img = root.querySelector(".mat img");
            await img.decode();
            const box = img.parentElement,
              heading = getComputedStyle(root.querySelector("h2"));
            return [
              root.clientWidth,
              img.height,
              box.clientHeight,
              getComputedStyle(img).objectFit,
              getComputedStyle(img).objectPosition,
              heading.fontSize,
              heading.marginTop,
            ];
          }, width);
        if (process.env.SHOTS)
          await page
            .locator(".mat")
            .first()
            .screenshot({
              path: process.env.SHOTS + "/" + room + fit + width + ".png",
            });
        row.push(result);
      }
      await page
        .locator(".sheet")
        .evaluate((el) => el.style.removeProperty("width"));
      samples.push(row);
    }
    console.log(
      "Geometry",
      JSON.stringify(samples),
      "mobile",
      narrow,
      "notes",
      afterReject === note,
      afterSuggestion === note,
    );
    assert.equal(narrow, 1);
    assert.equal(afterReject, note);
    assert.equal(afterSuggestion, note);
    for (const row of samples) {
      assert.deepEqual(row, samples[0]);
      for (const [width, h, box, mode, pos] of row) {
        assert.ok(Math.abs(h - box) <= 1);
        assert.equal(mode, fit);
        assert.equal(pos, point);
      }
    }
  }
  await compareSurface("contain", "50% 50%");
  await hit("Work");
  await page.getByLabel("Search artwork").fill("Tide");
  await page.locator(".rack button").first().click();
  await page.getByRole("button", { name: /1. Home \/ Selected works/ }).click();
  await see("Placement only · Tide");
  await hit("Work");
  await hit("List");
  await page.locator(".listing button").first().click();
  await hit("Edit original details");
  await see("Review original details");
  await hit("Templates");
  assert.equal(await page.locator(".shelves .edition").count(), 12);
  await hit("Home");
  await page.locator("input[name=command]").fill("Use a light background");
  await hit("Review instruction →");
  await hit("Show before");
  await hit("Show proposed");
  await hit("Accept draft");
  await see("Saved to draft · r2");
  await hit("Home");
  await hit("Site");
  await hit("Talk");
  assert.equal(await draftNote.inputValue(), note);
  await hit("Home");
  await page.reload();
  await see("Welcome, June North");
  assert.equal(await page.locator(".folio.paper img").count(), 3);
  await hit("Work");
  await page.locator(".rack button").first().click();
  await page.getByRole("button", { name: /1. Home \/ Selected works/ }).click();
  await page.getByLabel("Image fit").selectOption("cover");
  await page.getByLabel("Vertical focus").press("End");
  await hit("Review framing");
  await hit("Accept draft");
  await see("Saved to draft · r3");
  await compareSurface("cover", "50% 100%");
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const differences = [];
  const inspectLayout = async (design) => {
    await hit("Preview");
    const article = page.locator(".folio");
    assert.equal(await article.getAttribute("data-design"), design);
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 860 });
      await page.evaluate(() =>
        Promise.all(
          [...document.querySelectorAll(".folio img")].map((img) =>
            img.decode(),
          ),
        ),
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
      );
      assert.ok(
        await article.evaluate((el) =>
          [...el.querySelectorAll(".mat img")].every(
            (img) => Math.abs(img.height - img.parentElement.clientHeight) <= 1,
          ),
        ),
      );
      if ([390, 1440].includes(width)) {
        const issues = await page.evaluate(async () =>
          (await axe.run()).violations.map((v) => [v.id, v.nodes[0].target]),
        );
        console.log(design, width, issues);
        assert.deepEqual(issues, []);
      }
      if (process.env.SHOTS && [390, 1440].includes(width))
        await article.screenshot({
          path: process.env.SHOTS + "/" + design.split(" ")[0] + width + ".jpg",
        });
    }
    await hit("Mobile width");
    const geometry = [];
    for (const width of [1440, 500]) {
      await page.setViewportSize({ width, height: 860 });
      geometry.push(
        await article.evaluate((el) => {
          const heading = getComputedStyle(el.querySelector("h2"));
          return [
            el.parentElement.clientWidth,
            getComputedStyle(el.querySelector(".folioTitle")).marginTop,
            heading.marginTop,
            heading.marginBottom,
            el.querySelector(".mat").getBoundingClientRect().top -
              el.getBoundingClientRect().top,
          ];
        }),
      );
    }
    console.log("Phone spacing", design, geometry);
    assert.equal(geometry[0][0], 375);
    if (JSON.stringify(geometry[0]) !== JSON.stringify(geometry[1]))
      differences.push(design);
    await page.setViewportSize({ width: 1440, height: 860 });
    await hit("Desktop width");
    await hit("Site");
  };

  await inspectLayout("Afterlight");
  await hit("Templates");
  await hit("Preview Folio No. 1");
  await hit("Show before");
  await hit("Show proposed");
  await hit("Accept draft");
  await see("Saved to draft · r4");

  await inspectLayout("Folio No. 1");
  await hit("Home");
  await page.locator("input[name=command]").fill("Use Quiet Wall");
  await hit("Review instruction →");
  await hit("Accept draft");
  await see("Saved to draft · r5");

  await inspectLayout("Quiet Wall");
  await hit("Phone preview");
  await hit("Review publication ↗");
  await see("Quiet Wall · paper · Inherited type");
  await hit("Confirm test publication");
  await see("Test release 1 / r5");
  await hit("Home");
  await page.reload();
  await hit("Continue editing ↗");
  await hit("History");
  await page.getByLabel("Earlier revision").fill("1");
  await hit("Preview restoration");
  await see("Afterlight · night · Inherited type");
  await hit("Accept draft");
  await see("Saved to draft · r6");
  assert.equal(
    await page.locator(".folio").getAttribute("data-design"),
    "Afterlight",
  );
  assert.equal(await page.locator(".folio img").count(), 3);
  await hit("View test release");
  assert.equal(
    await page.locator(".folio").getAttribute("data-design"),
    "Quiet Wall",
  );
  await hit("View draft");
  await hit("Inspect");
  const profile = page.getByText("Profile and pages", { exact: true });
  await profile.click();
  const name = page.getByLabel("Display name", { exact: true });
  const biography = page.getByRole("textbox", {
    name: "Biography",
    exact: true,
  });
  await name.fill("Unsubmitted name");
  await biography.fill("Unsubmitted biography");
  const heading = page.getByLabel("Heading", { exact: true });
  const newPage = page.getByLabel("New page", { exact: true });
  const newSection = page.getByLabel("New section on Home");
  await heading.fill("Coastal paintings");
  await newPage.fill("Archive");
  await newSection.fill("Early paintings");
  const inputs = [];
  for (const choice of ["Reject", "Accept draft"]) {
    await page.getByLabel("Typography").selectOption("Sans");
    await see("Typography → Sans");
    await hit(choice);
    const accepted = choice === "Accept draft";
    await see(accepted ? "Saved to draft · r7" : "Discarded");
    await see(accepted ? "Draft r7" : "Draft r6");
    await profile.click();
    assert.equal(
      await page.getByLabel("Typography").inputValue(),
      accepted ? "Sans" : "Inherited",
    );
    assert.equal(
      await page.locator(".mast strong").textContent(),
      "June North",
    );
    assert.equal(await page.locator(".folio .bio").count(), 0);
    assert.equal(await name.inputValue(), "Unsubmitted name");
    assert.equal(await biography.inputValue(), "Unsubmitted biography");
    inputs.push([
      await heading.inputValue(),
      await newPage.inputValue(),
      await newSection.inputValue(),
    ]);
    assert.equal(
      await page.locator(".folio h2").first().textContent(),
      "Selected works",
    );
  }
  await hit("Review profile");
  await see("Unsubmitted biography");
  await hit("Reject");
  await see("Discarded");
  assert.deepEqual(differences, []);
  console.log("Inspector edits", inputs);
  await profile.click();
  await hit("Discard profile edits");
  await name.fill("Reviewed name");
  await hit("Review profile");
  await see("Change the site name");
  await page.reload();
  await hit("Inspect");
  await profile.click();
  await biography.fill("Written after reload");
  await page
    .getByRole("button", { name: /Resume review/ })
    .first()
    .click();
  await see("Reviewed name");
  await hit("Accept draft");
  await see("Saved to draft · r8");
  await profile.click();
  assert.equal(await name.inputValue(), "Reviewed name");
  assert.equal(await page.locator(".folio .bio").count(), 0);
  assert.equal(await biography.inputValue(), "Written after reload");
  await hit("Review profile");
  await see("Change the site name");
  // Suppress the acknowledgment after commitment, then retry the same edit.
  let dropped = false;
  await page.route("**/canvas?*", async (route) => {
    if (dropped || route.request().method() !== "POST")
      return route.continue();
    const response = await route.fetch();
    assert.equal(response.status(), 200);
    dropped = true;
    await route.abort("failed");
  });
  await hit("Accept draft");
  await hit("Retry same request");
  assert.ok(dropped);
  await page.unroute("**/canvas?*");
  await see("Saved to draft · r9");
  await profile.click();
  assert.equal(await page.getByText("Discard profile edits").count(), 0);
  assert.equal(
    await page.locator(".folio .bio").textContent(),
    "Written after reload",
  );
  assert.deepEqual(
    inputs,
    Array(2).fill(["Coastal paintings", "Archive", "Early paintings"]),
  );
  await heading.fill("Only on Home");
  await newSection.fill("Only here");
  await newPage.fill("Archive");
  await hit("Review page");
  await hit("Accept draft");
  await see("Saved to draft · r10");
  await profile.click();
  assert.equal(await newPage.inputValue(), "");
  const selector = page.getByLabel("Page and section");
  await selector.selectOption({ index: 1 });
  assert.equal(await heading.inputValue(), "Selected works");
  assert.equal(
    await page.getByLabel("New section on Archive").inputValue(),
    "",
  );
  await selector.selectOption({ index: 0 });
  assert.equal(await heading.inputValue(), "Only on Home");
  assert.equal(await newSection.inputValue(), "Only here");
  console.log("All three layouts, publication and draft recovery passed");
  assert.deepEqual(errors, []);
  console.log("Workspace handoff and draft persistence passed");
  }
} finally {
  await b?.close();
  server.kill();
  await db.end();
}
