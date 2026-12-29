import assert from "node:assert/strict";
import { activeBook, fits, ready, routes, save, scenario, shot } from "./browser.mjs";

const emblem = "[data-record-emblem]";
const active = "[data-book-slug].is-center " + emblem;

const waitBook = async (page, slug) => {
  await page.waitForFunction((slug) => {
    const selected = document.querySelector(".book-3d.is-center");
    if (selected?.dataset.bookSlug !== slug) return false;
    const r = selected.getBoundingClientRect();
    return Math.abs(r.x + r.width / 2 - innerWidth / 2) < 8;
  }, slug);
  await page.locator(active + " canvas").waitFor();
};

scenario("Seven continuously rotating covers share one WebGL context and recover together", {}, async (page, t) => {
  await page.addInitScript(() => {
    window.shelfContexts = new Set();
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      const context = original.call(this, type, ...args);
      if (context && type === "webgl2" && args[0]?.powerPreference === "low-power") {
        window.shelfContexts.add(context);
      }
      return context;
    };
  });
  await ready(page, "/record?focus=daspro-sql");
  const canvas = page.locator(active + " canvas");
  await page.waitForFunction(() => document.querySelectorAll("[data-record-emblem] canvas").length === 7);
  assert.equal(await page.evaluate(() => window.shelfContexts.size), 1);
  await shot(page, "shelf-automatic");
  const profile = await page.evaluate(async () => {
    const tiles = [...document.querySelectorAll("[data-record-emblem] canvas")];
    const before = tiles.map((tile) => tile.toDataURL());
    const frames = [];
    const start = await new Promise(requestAnimationFrame);
    let last = start;
    while (last - start < 1800) {
      const now = await new Promise(requestAnimationFrame);
      frames.push(now - last);
      last = now;
    }
    frames.sort((a, b) => a - b);
    return {
      rotating: tiles.map((tile, i) => tile.isConnected && tile.toDataURL() !== before[i]),
      frames: frames.length, elapsed: last - start,
      p95: frames[Math.floor(frames.length * 0.95)], over50: frames.filter((d) => d > 50).length,
    };
  });
  assert.deepEqual(profile.rotating, routes.map(() => true));
  t.diagnostic(JSON.stringify(profile));
  save("shelf-automatic", profile);
  await shot(page, "shelf-turning");
  const samples = [];
  for (const slug of routes) {
    const book = page.locator('[data-book-slug="' + slug + '"]');
    await book.focus();
    await waitBook(page, slug);
    await shot(page, "cover-" + slug);
    assert.equal(await page.locator(emblem + " canvas ~ canvas").count(), 0);
    assert.equal(await page.locator(active).getAttribute("data-record-emblem"), slug.startsWith("eisd-") ? "eisd" : slug);
    const label = await book.getAttribute("aria-label");
    const face = book.locator(".book-3d__cover");
    assert.equal(await face.getAttribute("aria-hidden"), "true");
    const title = await face.locator("strong").textContent();
    assert.ok(title && label.includes(title));
    assert.match(await face.textContent(), /^Record:: N°\d\d.*20\d\d/);
    assert.ok(await face.evaluate((el) => {
      const heading = el.querySelector("strong");
      const logo = el.querySelector("[data-record-emblem]");
      const footer = el.lastElementChild;
      return heading.scrollWidth <= heading.clientWidth && footer.scrollWidth <= footer.clientWidth
        && heading.offsetTop + heading.offsetHeight < logo.offsetTop - logo.offsetHeight / 2;
    }), slug + " cover text fits above and below the emblem");
    const { width, height } = await canvas.boundingBox();
    samples.push({ slug, width, height });
    assert.ok(width > 50 && height > 50);
    await fits(page);
  }
  save("emblems", samples);
  const ext = await page.evaluateHandle(() => [...window.shelfContexts][0].getExtension("WEBGL_lose_context"));
  await ext.evaluate((gl) => gl.loseContext());
  await canvas.waitFor({ state: "detached" });
  assert.equal(await page.locator(emblem + " canvas").count(), 0);
  await page.locator(active + " img").waitFor();
  await shot(page, "lost-webgl");
  await ext.evaluate((gl) => gl.restoreContext());
  await canvas.waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await canvas.waitFor({ state: "detached" });
  assert.equal(await page.locator(emblem + " canvas").count(), 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await canvas.waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await fits(page);
  assert.equal(await page.evaluate(() => window.shelfContexts.size), 1);
});

scenario("Spinning covers stay interactive through selection, reading, wheel and drag", {}, async (page) => {
  await ready(page, "/record");
  await waitBook(page, "motionlab");
  await page.locator('[data-book-slug="eisd-practicum"]').click();
  await waitBook(page, "eisd-practicum");
  await page.keyboard.press("ArrowRight");
  await waitBook(page, "eisd-hrd");
  await page.locator(".book-3d.is-center").click();
  await page.locator("[data-dossier-paper]").waitFor();
  assert.equal(await page.locator(emblem + " canvas").count(), 0);
  await page.keyboard.press("Escape");
  await waitBook(page, "eisd-hrd");
  await page.locator("[data-refiling]").waitFor({ state: "detached" });
  await page.mouse.wheel(0, 185);
  await waitBook(page, "daspro-sql");
  await page.mouse.move(760, 400);
  await page.mouse.down();
  await page.mouse.move(540, 400, { steps: 8 });
  await page.mouse.up();
  await waitBook(page, "cci");
});

scenario("Mobile uses CSS transforms without WebGL and pauses offscreen and reduced motion", {
  width: 390, height: 844, touch: true, noGL: true,
}, async (page) => {
  await ready(page, "/record");
  const first = '[data-book-slug="motionlab"] img';
  const last = '[data-book-slug="produktifkuy"] img';
  const waitState = (selector, state) => page.waitForFunction(
    ([selector, state]) => document.querySelector(selector)?.getAnimations()[0]?.playState === state, [selector, state],
  );
  await waitState(first, "running");
  await waitState(last, "paused");
  await page.locator("[data-book-slug].is-center").press("End");
  await waitState(last, "running");
  await waitState(first, "paused");
  assert.equal(await page.locator(emblem + " canvas").count(), 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction((selector) => getComputedStyle(document.querySelector(selector)).transform === "none", last);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await waitState(last, "running");
  await shot(page, "fallback-webgl-unavailable");
  await page.keyboard.press("Enter");
  await page.locator("[data-dossier-paper]").waitFor();
});

for (const mode of ["reduced", "missing model"]) {
  scenario("Static emblems with " + mode, {
    reduce: mode === "reduced", expectedError: mode === "missing model" ? /ERR_FAILED/ : null,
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
