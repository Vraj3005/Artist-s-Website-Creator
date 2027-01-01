import assert from "node:assert/strict";
export async function templates(p, url, code) {
  const button = (name) => p.getByRole("button", { name, exact: true }),
    hit = async (name) => button(name).click(),
    see = async (text) => p.getByText(text).first().waitFor();
  const size = async (width) =>
    p.setViewportSize({ width, height: width > 800 ? 990 : 860 });
  const shot = async (name) => {
    await p.waitForTimeout(260);
    if (process.env.SHOTS)
      await p.screenshot({
        path: process.env.SHOTS + "/" + name + ".jpg",
        quality: 88,
      });
  };
  const axe = async (name) => {
    const issues = await p.evaluate(async () =>
      (await axe.run()).violations.map((v) => [v.id, v.nodes[0].target]),
    );
    console.log(name, issues);
    assert.deepEqual(issues, []);
  };
  await p.goto(url);
  await p.getByText("Explore all 12").click();
  await p.getByText("Pixel Field").first().click();
  await p.getByText("Start with this reference").click();
  await p.getByLabel("Local one-time code").fill(code);
  await hit("Enter studio");
  await p.getByText("Start or resume").click();
  await p.getByLabel("Artist or studio name").fill("Leni Park");
  await hit("Continue →");
  assert.equal(await p.getByLabel("Design reference").inputValue(), "9");
  await hit("Continue →");
  await p.getByText("Illustrator · Five").click();
  await hit("Review draft");
  await hit("Create private draft →");
  await p.waitForURL("**/canvas?w=**");
  await p.reload();
  await see("Welcome, Leni Park");
  assert.equal(
    await p.locator('[data-design="Pixel Field"] .mat img').count(),
    5,
  );
  await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  await size(1440);
  await hit("Templates");
  await shot("catalog");
  await p.getByText("Compare layouts").click();
  await shot("compare");
  await size(390);
  await hit("Phone");
  await hit("B · Pixel Field");
  await shot("phone");
  await p.keyboard.press("Escape");
  await size(1440);
  await axe("Templates");
  for (const [k, v] of Object.entries({
    discipline: "Digital art",
    mood: "Playful",
    density: "Dense",
    layout: "Index",
  }))
    await p.getByLabel(k, { exact: true }).selectOption(v);
  assert.equal(await p.locator(".edition").count(), 1);
  await hit("Clear filters");
  const concept = button("Explore Room Guide");
  await concept.scrollIntoViewIfNeeded();
  const y = await p.evaluate(() => scrollY);
  await concept.click();
  await see("Preview only · sample cover");
  await hit("← Back to templates");
  assert.equal(await p.evaluate(() => scrollY), y);
  assert(await concept.evaluate((el) => el === document.activeElement));
  await hit("Favorite Pixel Field");
  await hit("Favorites");
  assert.equal(await p.locator(".edition").count(), 1);
  await hit("Clear filters");
  await p.getByLabel("Search templates").fill("no-such-tag");
  await see("No matching");
  await hit("Show all");
  await hit("Sample art");
  await see("Lina Park");
  await hit("My portfolio");
  await p.getByText("Compare layouts").click();
  await hit("Tablet");
  assert.equal(
    await p
      .locator(".pairs .sheet")
      .first()
      .evaluate((el) => el.style.width),
    "768px",
  );
  await hit("Desktop");
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await size(width);
    await p.waitForTimeout(120);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
    );
    assert.equal(
      await p
        .locator(".comparison")
        .evaluate((e) => e.scrollWidth - e.clientWidth),
      0,
    );
    if (width === 390 || width === 1440) await axe("Compare " + width);
  }
  await hit("Review Folio No. 1 →");
  await hit("Reject");
  await see("Discarded");
  await see("Draft r1");
  await hit("Templates");
  await hit("Recent");
  await hit("Preview Folio No. 1");
  await hit("Accept draft");
  await see("Saved to draft · r2");
  await hit("Edit placement of Citron");
  await p.getByLabel("Caption", { exact: true }).fill("Sunlit");
  await p.getByLabel("Position in section").selectOption("1");
  await p.getByLabel("Image fit").selectOption("cover");
  await p.getByLabel("Horizontal focus").press("End");
  await hit("Templates");
  await hit("Explore Quiet Wall");
  await p.keyboard.press("Escape");
  await hit("Site");
  assert.equal(
    await p.getByLabel("Caption", { exact: true }).inputValue(),
    "Sunlit",
  );
  await p.getByLabel("Caption", { exact: true }).scrollIntoViewIfNeeded();
  await shot("inspector");
  await hit("Review framing");
  await hit("Accept draft");
  await see("Saved to draft · r3");
  await hit("Templates");
  await hit("Preview Pixel Field");
  await hit("Accept draft");
  await see("Saved to draft · r4");
  await p.reload();
  await hit("Preview");
  await size(1440);
  await p.locator(".sheet").scrollIntoViewIfNeeded();
  await p.mouse.move(0, 0);
  await shot("pixel");
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await size(width);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
    );
    assert.equal(await p.locator(".mat img").count(), 5);
    if (width === 390) await shot("small");
  }
  await size(1440);
  await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  await axe("Pixel");
  const first = p.locator(".hang button").first();
  assert.equal(await first.locator("strong").textContent(), "Sunlit");
  assert.equal(
    await first
      .locator("img")
      .evaluate((el) => getComputedStyle(el).objectPosition),
    "100% 50%",
  );
  await first.focus();
  await p.keyboard.press("Enter");
  await see("1 / 5");
  await p.keyboard.press("ArrowRight");
  await see("2 / 5");
  await shot("detail");
  await p.keyboard.press("Escape");
  assert(await first.evaluate((el) => el === document.activeElement));
  await hit("Site");
  await see("Draft r4");
  await see("Unpublished");
  await pendingAndFonts(p, hit, see);
  console.log("Illustrator journey passed");
}

async function pendingAndFonts(p, hit, see) {
  const original = async (title) => {
    await hit("Work");
    await p.locator(".rack button").filter({ hasText: title }).click();
    await hit("Edit original details");
  };
  const fields = ["Title", "Image description", "Credit"];
  const details = p
    .locator("details[open]")
    .filter({ hasText: "Review original details" });
  const values = () =>
    Promise.all(
      fields.map((f) => details.getByLabel(f, { exact: true }).inputValue()),
    );
  const edit = async (title) => {
    await original(title);
    const expected = fields.map((f) => "Pending " + title + " " + f);
    for (const [i, label] of fields.entries())
      await details.getByLabel(label, { exact: true }).fill(expected[i]);
    return expected;
  };
  const accept = async (r) => {
    await hit("Accept draft");
    await see("Saved to draft · r" + r);
  };
  const family = async (selector) =>
    p
      .locator(selector + " .mast strong")
      .evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).fontFamily));
  const compare = async (citronSaved = false) => {
    await hit("Templates");
    await p.getByText("Compare layouts").click();
    await p.locator(".pairs .mast").last().waitFor();
    assert.equal(
      await p
        .locator(".pairs")
        .evaluate((e) =>
          e.innerHTML.includes("Pending Citron Image description"),
        ),
      citronSaved,
    );
    assert.equal(
      await p
        .locator(".pairs")
        .evaluate((e) =>
          /Pending After hours|Unsent caption/.test(e.innerHTML),
        ),
      false,
    );
    const types = await family(".pairs");
    await p.keyboard.press("Escape");
    return types;
  };
  const font = async (face, r) => {
    await hit("Site");
    await hit("Inspect");
    await p.getByText("Profile and pages", { exact: true }).click();
    await p.getByLabel("Typography").selectOption(face);
    await accept(r);
  };
  const a = await edit("Citron"),
    b = await edit("After hours");
  await hit("Edit placement of Sunlit");
  await p.getByLabel("Caption", { exact: true }).fill("Unsent caption");
  await compare();
  await original("Citron");
  const found = await values();
  console.log("After cancel", found);
  await hit("Templates");
  await hit("Preview Folio No. 1");
  await accept(5);
  await font("Serif", 6);
  const serif = await compare();
  console.log("Serif comparison", serif);
  assert.deepEqual(found, a);
  assert.deepEqual(serif, ["Newsreader, serif", "Newsreader, serif"]);
  await hit("Preview Pixel Field");
  await see("Your proposal");
  assert.deepEqual(await family(".stage"), ["Newsreader, serif"]);
  await accept(7);
  assert.deepEqual(await family(".stage"), ["Newsreader, serif"]);
  await hit("Edit placement of Sunlit");
  assert.equal(
    await p.getByLabel("Caption", { exact: true }).inputValue(),
    "Unsent caption",
  );
  await original("After hours");
  assert.deepEqual(await values(), b);
  await hit("Review original details");
  await hit("Reject");
  await see("Discarded");
  assert.deepEqual(await values(), b);
  await hit("Review publication ↗");
  await hit("Confirm test publication");
  await see("Test release 1 / r7");
  await hit("View test release");
  assert.equal(
    await p
      .locator(".folio")
      .evaluate((e) => /Pending |Unsent caption/.test(e.innerHTML)),
    false,
  );
  await hit("View draft");
  await original("Citron");
  assert.deepEqual(await values(), a);
  await hit("Review original details");
  await see("Pending Citron Title");
  let lost = false;
  await p.route("**/canvas?*", async (route) => {
    if (lost || route.request().method() !== "POST") return route.continue();
    assert.equal((await route.fetch()).status(), 200);
    lost = true;
    await route.abort("failed");
  });
  await hit("Accept draft");
  await hit("Retry same request");
  await see("Saved to draft · r8");
  await p.unroute("**/canvas?*");
  assert.ok(lost);
  assert.equal(
    await details
      .getByText("Unsaved original details", { exact: false })
      .count(),
    0,
  );
  await original("After hours");
  assert.deepEqual(await values(), b);
  await p.reload();
  await see("Draft r8");
  assert.deepEqual(await family(".stage"), ["Newsreader, serif"]);
  await original("Pending Citron Title");
  assert.deepEqual(await values(), a);
  await original("After hours");
  assert.notDeepEqual(await values(), b);
  await font("Sans", 9);
  assert.deepEqual(await compare(true), ["system-ui", "system-ui"]);
  await hit("Preview Folio No. 1");
  await accept(10);
  assert.deepEqual(await family(".stage"), ["system-ui"]);
  await font("Inherited", 11);
  assert.deepEqual(await compare(true), ["system-ui", "system-ui"]);
  await hit("Preview Pixel Field");
  await accept(12);
  await p.reload();
  await see("Draft r12");
  assert.deepEqual(await family(".stage"), ["system-ui"]);
}
