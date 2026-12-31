import assert from "node:assert/strict";
import { fits, openSearch, phone, ready, scenario } from "./browser.mjs";

scenario("CV files and shortcuts stay private in both languages", { reduce: true }, async page => {
  for (const suffix of ["", "-placeholder"]) {
    const response = await page.request.get("/cv-rizky-ananda-herly" + suffix + ".pdf");
    assert.equal(response.status(), 404);
  }
  for (const prefix of ["", "/id"]) {
    await ready(page, prefix + "/about");
    await openSearch(page);
    const text = await page.locator("body").innerText();
    assert.doesNotMatch(text, /\bCV\b|curriculum vitae|spotify/i);
    assert.equal(await page.locator('a[href$=".pdf"]').count(), 0);
    await page.keyboard.press("Escape");
    await ready(page, prefix + "/record/produktifkuy");
    assert.equal(await page.locator('a[href$=".pdf"]').count(), 0);
  }
});

for (const viewport of [{ width: 1512, height: 861 }, { ...phone, width: 320 }]) {
  scenario("Header measures live frames and preserves the cover at " + viewport.width, {
    ...viewport, reduce: true,
  }, async page => {
    const metrics = page.locator("[data-header-metrics]");
    await ready(page, "/");
    assert.equal(await metrics.isVisible(), false);
    await ready(page, "/motionlab");
    await page.waitForFunction(() => {
      const text = document.querySelector("[data-header-metrics]")?.innerText;
      return /BDG::\d\d:\d\dWIB/.test(text) && /FPS::[1-9]\d*/.test(text) && /LCP::\d+\.\ds/.test(text);
    });
    const row = await metrics.boundingBox();
    const nav = await page.locator(".bar-row").boundingBox();
    assert.ok(row.height <= 20 && row.y + row.height <= nav.y + 1);
    await page.evaluate(() => scrollTo(0, 460));
    await page.waitForFunction(() => document.querySelector(".site-header").getBoundingClientRect().bottom <= 0);
    assert.equal((await metrics.boundingBox()).y, 0);
    assert.equal(await metrics.evaluate(el => getComputedStyle(el).pointerEvents), "none");
    await fits(page);
  });
}

async function waitForHeader(page, visible) {
  await page.waitForFunction(visible => {
    const header = document.querySelector(".site-header");
    const dock = document.querySelector(".quick-dock");
    const bounds = header.getBoundingClientRect();
    return (visible ? bounds.top >= -1 : bounds.bottom <= 0)
      && header.classList.contains("is-away") !== visible
      && dock.classList.contains("is-visible") !== visible
      && dock.inert === visible;
  }, visible);
}

scenario("Home hides on descent and reveals the cover smoothly on ascent", {
  width: 1512, height: 861,
}, async page => {
  await ready(page, "/");
  await page.keyboard.press("Escape");
  await page.locator("#top[data-ready]").waitFor();
  await page.mouse.move(650, 14);
  const sample = (targets) => page.evaluate(async targets => {
    const header = document.querySelector(".site-header");
    const row = header.querySelector(".bar-row").parentElement;
    const end = document.querySelector("#top").offsetHeight;
    const frames = [];
    for (const [amount, duration] of targets) {
      window.scrollTo({ top: end - amount, behavior: "instant" });
      const start = performance.now();
      do {
        await new Promise(requestAnimationFrame);
        frames.push({
          cover: header.hasAttribute("data-cover-nav"),
          alpha: Number(getComputedStyle(row).opacity),
          away: header.classList.contains("is-away"),
        });
      } while (performance.now() - start < duration ||
        (duration >= 500 && row.getAnimations().length && performance.now() - start < 3000));
    }
    return frames;
  }, targets);
  for (const [distance, cover] of [[22, false], [125, true]]) {
    const trace = await sample([[distance, 740]]);
    const swap = trace.findIndex(frame => frame.cover === cover);
    assert.ok(swap > 0 && Math.min(trace[swap].alpha, trace[swap - 1].alpha) < .2);
    assert.ok(trace.filter(frame => frame.alpha > .05 && frame.alpha < .95).length >= 3);
    assert.deepEqual(trace.at(-1), { cover, alpha: 1, away: !cover });
    await waitForHeader(page, cover);
  }
  const reversal = await sample([[22, 55], [125, 75], [22, 240], [125, 690]]);
  assert.deepEqual(reversal.at(-1), { cover: true, alpha: 1, away: false });
  await page.mouse.move(635, 14);
  await page.mouse.wheel(0, 200);
  await page.waitForFunction(() => scrollY >= document.querySelector("#top").offsetHeight + 72);
  await waitForHeader(page, false);
  await page.mouse.wheel(0, -50);
  await waitForHeader(page, true);
  assert.equal(await page.locator(".site-header[data-cover-nav]").count(), 0);
  await page.waitForFunction(() => scrollY <= document.querySelector("#top").offsetHeight + 27
    && !document.documentElement.classList.contains("lenis-scrolling"));
  assert.deepEqual((await sample([[125, 680]])).at(-1), { cover: true, alpha: 1, away: false });
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.deepEqual((await sample([[22, 230]])).at(-1), { cover: false, alpha: 1, away: true });
  await waitForHeader(page, false);
  await fits(page);
});

scenario("A clicked navigation link or a parked cursor cannot pin the header on About", {
  height: 861,
}, async page => {
  await ready(page, "/");
  await page.keyboard.press("Escape");
  await page.locator("#top[data-ready]").waitFor();
  await page.locator('.bar-nav__link[href="/about"]').click();
  await page.waitForURL(url => url.pathname === "/about");
  await page.waitForSelector("html[data-veil-nav]", { state: "detached" });
  await page.mouse.wheel(0, 510);
  await waitForHeader(page, false);
  await page.mouse.move(635, 435);
  await page.waitForFunction(() => scrollY >= 508);
  await page.mouse.move(635, 14);
  await waitForHeader(page, true);
  await page.mouse.wheel(0, 340);
  await waitForHeader(page, false);
  await page.waitForFunction(() => scrollY >= 846);
  await page.keyboard.press("Tab");
  await page.locator(".bar-brand").focus();
  await waitForHeader(page, true);
  assert.equal(await page.locator(".bar-brand:focus").count(), 1);
});

scenario("Phone header and quick controls trade places on scroll", phone, async page => {
  await ready(page, "/id/about");
  await page.evaluate(() => scrollTo(0, 415));
  await waitForHeader(page, false);
  await page.evaluate(() => scrollTo(0, 270));
  await waitForHeader(page, true);
  await page.locator(".bar-pill--menu").tap();
  await page.locator("#mobile-menu-overlay").waitFor();
  await waitForHeader(page, true);
});
