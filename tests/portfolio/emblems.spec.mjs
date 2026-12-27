import assert from "node:assert/strict";
import { activeBook, fits, ready, routes, save, scenario, shot } from "./browser.mjs";

const emblem = "[data-record-emblem]";
const active = "[data-book-slug].is-center " + emblem;

scenario("One live emblem for seven covers and recovery after context loss", {}, async (page) => {
  await ready(page, "/record");
  const canvas = page.locator(active + " canvas");
  const samples = [];
  for (const slug of routes) {
    const book = page.locator('[data-book-slug="' + slug + '"]');
    await book.focus();
    await page.waitForFunction((target) =>
      document.querySelector(".book-3d.is-center")?.dataset.bookSlug === target, slug);
    await canvas.waitFor();
    if (slug !== routes[0]) await page.locator(active + " canvas[data-spinning]").waitFor();
    await page.locator(active + " canvas:not([data-spinning])").waitFor();
    await shot(page, "cover-" + slug);
    assert.equal(await page.locator(emblem + " canvas").count(), 1);
    assert.equal(await page.locator(active).getAttribute("data-record-emblem"), slug.startsWith("eisd-") ? "eisd" : slug);
    assert.ok(await book.getAttribute("aria-label"));
    assert.equal(await book.locator(".book-3d__cover").textContent(), "");
    const { width, height } = await canvas.boundingBox();
    samples.push({ slug, width, height });
    assert.ok(width > 50 && height > 50);
    await fits(page);
  }
  save("emblems", samples);
  const ext = await canvas.evaluateHandle((el) => el.getContext("webgl2").getExtension("WEBGL_lose_context"));
  await ext.evaluate((gl) => gl.loseContext());
  await canvas.waitFor({ state: "detached" });
  await page.locator(active + " img").waitFor();
  await shot(page, "lost-webgl");
  await ext.evaluate((gl) => gl.restoreContext());
  await canvas.waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await canvas.waitFor({ state: "detached" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await canvas.waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await fits(page);
});

scenario("Book selection spins once, including both EISD volumes, and stays settled after reading", {}, async (page) => {
  await ready(page, "/record");
  const resting = page.locator(active + " canvas:not([data-spinning])");
  const turning = page.locator(active + " canvas[data-spinning]");
  await resting.waitFor();
  await page.mouse.move(660, 400);
  await page.mouse.move(820, 350, { steps: 5 });
  assert.equal(await turning.count(), 0);
  await page.mouse.move(20, 140);
  await page.locator('[data-book-slug="eisd-practicum"]').click();
  await turning.waitFor();
  assert.equal(await activeBook(page), "eisd-practicum");
  await page.keyboard.press("ArrowRight");
  await turning.waitFor();
  assert.equal(await activeBook(page), "eisd-hrd");
  await page.locator(".book-3d.is-center").click();
  await page.locator("[data-dossier-paper]").waitFor();
  await page.keyboard.press("Escape");
  await resting.waitFor();
  assert.equal(await activeBook(page), "eisd-hrd");
  await page.locator("[data-refiling]").waitFor({ state: "detached" });
  await page.mouse.wheel(0, 185);
  await turning.waitFor();
  assert.equal(await activeBook(page), "daspro-sql");
  await resting.waitFor();
  await page.mouse.move(760, 400);
  await page.mouse.down();
  await page.mouse.move(540, 400, { steps: 8 });
  await page.mouse.up();
  await turning.waitFor();
  assert.equal(await activeBook(page), "cci");
  await resting.waitFor();
});

for (const mode of ["reduced", "webgl unavailable", "missing model"]) {
  scenario("Static emblems with " + mode, {
    noGL: mode === "webgl unavailable", reduce: mode === "reduced", expectedError: mode === "missing model" ? /ERR_FAILED/ : null,
  }, async (page) => {
    if (mode === "missing model") await page.route("**/emblems/*.svg", (route) => route.abort("failed"));
    await ready(page, "/record");
    await page.locator("[data-book-slug].is-center").focus();
    await page.keyboard.press("ArrowRight");
    await page.locator('[data-book-slug="eisd-practicum"].is-center').waitFor();
    await page.waitForTimeout(750);
    await page.locator(active + " img").evaluate((img) => img.decode());
    await shot(page, "fallback-" + mode.replaceAll(" ", "-"));
    assert.equal(await page.locator(emblem + " canvas").count(), 0);
    assert.equal(await activeBook(page), "eisd-practicum");
    await page.keyboard.press("Enter");
    await page.locator("[data-dossier-paper]").waitFor();
  });
}
