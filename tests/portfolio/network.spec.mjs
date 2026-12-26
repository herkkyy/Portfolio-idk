import assert from "node:assert/strict";
import { current, ready, save, scenario, shot, waitFocus } from "./browser.mjs";

for (const mode of ["delayed", "corrupt"]) {
  scenario("Close EISD with a " + mode + " photo", {}, async (page, t) => {
    const shelf = "/record?focus=eisd-practicum";
    const book = '[data-book-slug="eisd-practicum"].is-center';
    const photo = page.locator('[data-dossier-photo="eisd-lab"]');
    const requests = [];
    const { promise, resolve } = Promise.withResolvers();
    await page.route("**/media/documentation/eisd-lab-*.webp", async (route) => {
      requests.push(new URL(route.request().url()).pathname);
      if (mode === "corrupt") return route.fulfill({ contentType: "image/webp", body: "invalid webp" });
      await promise;
      await route.continue();
    });
    try {
      await ready(page, shelf);
      const requested = page.waitForRequest("**/media/documentation/eisd-lab-*.webp");
      await page.locator(book).click();
      await page.waitForURL("/record/eisd-practicum");
      await photo.scrollIntoViewIfNeeded();
      await requested;
      if (mode === "delayed") {
        assert.equal(await photo.locator("img").evaluate((img) => img.complete), false);
      } else {
        const status = photo.getByRole("status");
        await status.waitFor();
        assert.match(await status.innerText(), /Photo unavailable/);
        assert.ok(requests.some((path) => path.endsWith("-480.webp")), "thumbnail retry");
      }
      await shot(page, "eisd-" + mode);
      await page.locator("[data-dossier-close]").click();
      await page.waitForURL(shelf);
      await waitFocus(page, book);
      assert.equal(await page.locator("[data-dossier-paper], #veil.is-active, html.lenis-stopped").count(), 0);
      t.diagnostic(JSON.stringify({ requests, returned: current(page) }));
    } finally {
      resolve();
    }
  });
}

scenario("Hobby transfer at desk, fan and enlarged photo", {}, async (page, t) => {
  const images = async (selector) => page.locator(selector).evaluateAll(async (items) => {
    await Promise.all(items.map((img) => img.decode()));
    return performance.getEntriesByType("resource")
      .filter((entry) => entry.name.includes("/media/hobby/"))
      .map(({ name, transferSize }) => ({ path: new URL(name).pathname, bytes: transferSize }));
  });
  await ready(page, "/about");
  const desk = await images("#hobby-trigger img");
  await page.locator("#hobby-trigger").click();
  await page.locator("[data-hobby-photo]").first().waitFor();
  const opened = await images("[data-hobby-photo] img");
  await page.locator('[data-hobby-photo="4"]').press("Enter");
  await page.locator("[data-hobby-full] img").waitFor();
  const expanded = await images("[data-hobby-full] img");
  const stages = { desk, fan: opened.slice(desk.length), full: expanded.slice(opened.length) };
  const bytes = Object.fromEntries(Object.entries(stages).map(([key, entries]) =>
    [key, entries.reduce((sum, entry) => sum + entry.bytes, 0)]));
  save("hobby-transfer", { stages, bytes });
  t.diagnostic(JSON.stringify(bytes));
  assert.equal(new Set(opened.map((r) => r.path)).size, 7);
  assert.ok(opened.every((r) => r.path.endsWith("-480.webp")));
  assert.deepEqual(stages.full.map((r) => r.path), ["/media/hobby/camera-mirror-1600.webp"]);
});
