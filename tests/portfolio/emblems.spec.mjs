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
    await page.waitForTimeout(650);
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
