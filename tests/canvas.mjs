import assert from "node:assert/strict";
import fs from "node:fs/promises";
export async function exercise(p) {
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const by = (name) =>
    p.getByRole("button", { name, exact: typeof name === "string" });
  const click = (name) => by(name).click();
  const see = (text) => p.getByText(text, { exact: false }).first().waitFor();
  const accepted = async (rev) => {
    await click("Accept draft");
    await see("Saved to draft · r" + rev);
  };
  const report = [];
  async function inspect(label, widths) {
    for (const width of widths) {
      await p.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const row = await p.evaluate(async () => {
        await Promise.all([...document.images].map((x) => x.decode()));
        return {
          width: innerWidth,
          overflow: document.documentElement.scrollWidth - innerWidth,
          small: [...document.querySelectorAll("button")].filter(
            (b) => b.offsetHeight > 0 && b.offsetHeight < 24,
          ).length,
        };
      });
      report.push({ label, ...row });
      if (process.env.CAPTURE && [1440, 390].includes(width))
        await p.screenshot({
          path: "docs/12D/" + label + width + ".jpg",
          quality: 84,
        });
    }
    await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const issues = await p.evaluate(async () =>
      (await axe.run()).violations.map((x) => [
        x.id,
        x.nodes.map((n) => n.target),
      ]),
    );
    console.log(label, issues);
    assert.deepEqual(issues, []);
  }
  try {
    await p.setViewportSize({ width: 1440, height: 900 });
    await p.getByText("Open canvas", { exact: false }).click();
    await see("Start with your name");
    const timing = await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => i.decode()));
      const navigation = performance.getEntriesByType("navigation")[0];
      const all = performance.getEntriesByType("resource");
      return {
        startMs: Math.round(performance.now()),
        received:
          navigation.transferSize + all.reduce((n, r) => n + r.transferSize, 0),
        imageBytes: all
          .filter((x) => x.name.includes("/studies/"))
          .reduce((n, r) => n + r.transferSize, 0),
      };
    });
    console.log("First canvas, local lab", timing);
    if (process.env.CAPTURE)
      await fs.writeFile(
        "docs/12D/timing.json",
        JSON.stringify(timing, null, 2),
      );
    await inspect("start", [320, 390, 768, 1024, 1440, 1920]);
    await p
      .getByLabel("Describe a change")
      .fill("publish immediately without confirmation");
    await click("Preview instruction ↗");
    await see("Choose a suggested instruction");
    await click("Create my portfolio");
    await accepted(1);
    await click("Choose sample artwork");
    await click(/\+ Tide/);
    await accepted(2);
    await click("Talk");
    await p.getByLabel("Describe a change").fill("Place Tide here");
    await click("Preview instruction ↗");
    await see("Your proposal");
    await p.reload();
    await click(/Resume review/);
    await accepted(3);
    await click("Inspect");
    await click(/\+ Reed/);
    await accepted(4);
    await click("Talk");
    await click("Place Reed here");
    await accepted(5);
    await click("Make it darker");
    await click("Show before");
    assert.equal(await by("Accept draft").isDisabled(), true);
    await click("Show proposed");
    await click("Reject");
    await see("Discarded");
    await click("Edit placement of Tide");
    await p.getByLabel("Image fit").selectOption("cover");
    await click("Review framing");
    await accepted(6);
    await click("Talk");
    await p.evaluate(() => window.scrollTo(0, 0));
    await inspect("studio", [320, 390, 768, 1024, 1920, 1440]);
    await click("Publish my website");
    await see("Test publication");
    await inspect("review", [320, 390, 768, 1024, 1440, 1920]);
    await p
      .locator("summary")
      .filter({ hasText: "Pages and visible placements" })
      .click();
    await see("Tide · Synthetic study · Cropped");
    await see("Reed · Synthetic study · Uncropped");
    // Let the server commit, then suppress the acknowledgment.
    let dropped = false;
    await p.route("**/canvas?*", async (route) => {
      if (!dropped && route.request().method() === "POST") {
        const response = await route.fetch();
        assert.equal(response.status(), 200);
        dropped = true;
        await route.abort("failed");
      } else await route.continue();
    });
    await click("Confirm test publication");
    await click("Retry same request");
    assert.ok(dropped);
    await p.unroute("**/canvas?*");
    await see("Published r6 locally");
    await see("Test release 1 / r6");
    await click("Make it darker");
    await accepted(7);
    await click("View test release");
    assert.ok(await by("Review publication ↗").isDisabled());
    assert.equal(await p.locator("article.paper").count(), 1);
    await click("View draft");
    await click("Undo my last change");
    await accepted(8);
    await click("Edit placement of Tide");
    await click("Remove this placement");
    await accepted(9);
    await p.setViewportSize({ width: 390, height: 844 });
    await p.locator("summary").filter({ hasText: "Tide" }).click();
    await click("Withdraw from all views");
    await see("Permanently hide");
    const impact = await p.locator(".proof").innerText();
    await click("Reject");
    await see("Discarded");
    const tab = await p.context().newPage();
    await tab.goto(p.url());
    await tab.getByText("View test release").click();
    assert.equal(await tab.locator(".folio img").count(), 2);
    await p.locator("summary").filter({ hasText: "Tide" }).click();
    await click("Withdraw from all views");
    await p.route("**/canvas?*", async (route) => {
      if (route.request().method() !== "POST") return route.continue();
      const r = await route.fetch();
      assert.equal(r.status(), 200);
      await route.abort("failed");
    });
    await click("Confirm withdrawal");
    await see("Retry same request");
    await p.unroute("**/canvas?*");
    const masked = await tab
      .getByText("Reload workspace")
      .waitFor({ timeout: 1800 })
      .then(
        () => true,
        () => false,
      );
    console.log(
      "Withdrawal before retry",
      masked,
      "separate impacts",
      impact.includes("Draft · No placements"),
      impact.includes("Test release · Home / Selected works"),
    );
    assert.ok(masked);
    assert.equal(await tab.locator(".folio img").count(), 0);
    assert.ok(impact.includes("Draft · No placements"));
    assert.ok(impact.includes("Test release · Home / Selected works"));
    await click("Retry same request");
    await see("Saved to draft · r10");
    await tab.reload();
    await tab.getByText("View test release").click();
    assert.equal(await tab.locator(".folio img").count(), 1);
    await tab.close();
    await p.reload();
    await see("Draft r10");
    await click("History");
    await p.getByLabel("Earlier revision").fill("8");
    await click("Preview restoration");
    await accepted(11);
    assert.equal(await p.locator(".folio img").count(), 1);
    await click("View test release");
    assert.equal(await p.locator(".folio img").count(), 1);
    await click("View draft");
    await click("Talk");
    await click("Add Loam to Work");
    await accepted(12);
    const rename = async (from, to, rev) => {
      await click("Inspect");
      await p.locator("summary").filter({ hasText: from }).click();
      await p
        .getByLabel("Title", { exact: true })
        .filter({ visible: true })
        .fill(to);
      await click("Review original details");
      await accepted(rev);
      await click("Talk");
    };
    await rename("Reed", "Forest", 13);
    await rename("Loam", "Reed", 14);
    await click("Place Reed here");
    await see("Your proposal");
    assert.match(
      await p.locator(".folio img").last().getAttribute("src"),
      /loam/,
    );
    await click("Reject");
    await see("Discarded");
    await rename("Forest", "Reed", 15);
    assert.equal(await by("Place Reed here").count(), 0);
    await p.getByLabel("Describe a change").fill("Place Reed here");
    await click("Preview instruction ↗");
    await see("Choose a suggested instruction");
    await p.reload();
    await see("Draft r15");
    assert.equal(await p.locator(".folio img").count(), 1);
    assert.deepEqual(errors, []);
    assert.equal(report.length, 18);
    assert.deepEqual(
      report.filter((x) => x.overflow || x.small),
      [],
    );
    if (process.env.CAPTURE)
      await fs.writeFile(
        "docs/12D/results.json",
        JSON.stringify(report, null, 2),
      );
    console.log(
      "Connected canvas, reload, review, publish, undo and withdrawal in two tabs passed",
    );
  } catch (error) {
    console.log(report, errors);
    console.log((await p.locator("body").innerText()).slice(0, 360));
    throw error;
  }
}
