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
  console.log("Illustrator journey passed");
}
