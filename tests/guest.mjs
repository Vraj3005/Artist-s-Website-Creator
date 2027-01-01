import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
export async function guest(browser, db) {
  const site = "https://synthetic-preview.sdpl.online",
    url = "http://127.0.0.1:8187";
  assert.equal(db.options.database, "sedani_preview");
  const server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "8187",
    ],
    {
      cwd: "production",
      env: { ...process.env, SEDANI_PREVIEW_ORIGIN: site },
      stdio: "inherit",
    },
  );
  const ctx = await browser.newContext();
  try {
    for (let i = 0; i < 80; i++) {
      try {
        await fetch(url);
        break;
      } catch {
        await wait(100);
      }
    }
    await ctx.route("**/*", async (route) => {
      const r = route.request();
      if (!r.url().startsWith(site + "/")) return route.abort();
      const response = await route.fetch({
        url: r.url().replace(site, url),
        headers: {
          ...(await r.allHeaders()),
          "x-forwarded-host": new URL(site).host,
          "x-forwarded-proto": "https",
        },
        maxRedirects: 0,
      });
      await route.fulfill({ response });
    });
    const a = await ctx.newPage(),
      b = await ctx.newPage();
    ctx.setDefaultTimeout(10000);
    await a.goto(site + "/access");
    await a.getByText("Create guest studio").click();
    await a.getByLabel("Artist or studio name").waitFor();
    const first = a.url();
    await a.goto(site);
    await a.getByLabel("Describe your portfolio").fill("Private study A");
    await a.getByText("Afterlight").first().click();
    await a.getByText("Start with this reference").click();
    await a.getByText("Sign out").waitFor();
    await b.goto(site + "/access");
    await b.getByText("Sign out").click();
    await b.getByText("Create guest studio").waitFor();
    await a.reload();
    await a.getByText("Create guest studio").click();
    await a.getByLabel("Artist or studio name").fill("Artist B");
    await a.getByText("Continue →").click();
    assert.equal(await a.getByLabel("Creative brief").inputValue(), "");
    assert.equal(await a.getByLabel("Design reference").inputValue(), "");
    const row = (
      await db.query(
        "select preferences from artist_setup where workspace=$1",
        [new URL(a.url()).searchParams.get("w")],
      )
    ).rows[0];
    assert.equal(row.preferences.brief, "");
    assert.equal(row.preferences.reference, null);
    const denied = await a.evaluate(
      async (path) => (await fetch(path, { redirect: "manual" })).type,
      first,
    );
    assert.equal(denied, "opaqueredirect");
    console.log("Isolated guests, handoff privacy and owner denial passed");
  } finally {
    await ctx.close();
    server.kill();
  }
}
