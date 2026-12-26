import assert from "node:assert/strict";
import { activeBook, center, current, fits, focused, phone, ready, routes, save, scenario, shot } from "./browser.mjs";

const selected = "[data-book-slug].is-center";
const paper = "[data-dossier-paper]";
const shelf = "/record";
const assertCentered = ({ dx, dy = 0 }) =>
  assert.ok(Math.max(Math.abs(dx), Math.abs(dy)) <= 4, JSON.stringify({ dx, dy }));

for (const size of [phone, { width: 320, touch: true }, { width: 1060 }, { width: 1061 }, { width: 1512 }]) {
  scenario("03, 13 · contents " + size.width, { ...size, reduce: true }, async (page, t) => {
    await ready(page, shelf + "/motionlab");
    const { dx, width } = await center(page.locator(paper));
    const mobile = await page.locator(".dossier-mobile-toc__btn").isVisible();
    if (mobile) await page.locator(".dossier-mobile-toc__btn").click();
    const entries = page.locator(".dossier-toc__link:visible");
    const rects = await entries.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
    t.diagnostic(JSON.stringify({ dx, width, mobile, heights: rects.map((r) => r.height) }));
    await shot(page, "reader-" + size.width);
    await fits(page);
    assert.ok(rects.length > 2);
    assert.ok(rects.every((r, i) => r.width >= 44 && r.height >= 44 && (!i || r.top >= rects[i - 1].bottom)));
    assertCentered({ dx });
    assert.ok(width <= 816);
    await entries.nth(2).click();
    await page.waitForFunction(() => window.scrollY > 30);
  });
}

scenario("04, 06, 13 · viewport and three points per cover", { reduce: true }, async (page, t) => {
  await ready(page, shelf);
  const first = await center(page.locator(selected + " .book-3d__cover"));
  const samples = [];
  for (const slug of routes) {
    const idx = routes.indexOf(slug);
    const nearby = routes[idx ? idx - 1 : 1];
    for (const fraction of [0.2, 0.5, 0.8]) {
      await page.mouse.move(10, 100);
      await page.locator('[data-book-slug="' + nearby + '"]').focus();
      await page.locator('[data-book-slug="' + nearby + '"].is-center').waitFor();
      const point = await page.locator('[data-book-slug="' + slug + '"] .book-3d__cover').evaluate((el, fraction) => {
        const rect = el.getBoundingClientRect();
        const x = Math.round(rect.left + fraction * rect.width);
        const y = Math.round(rect.top + rect.height / 2);
        return { x, y, hit: document.elementFromPoint(x, y)?.closest("[data-book-slug]")?.dataset.bookSlug };
      }, fraction);
      await page.mouse.click(point.x, point.y);
      await page.waitForTimeout(90);
      const opened = current(page) !== shelf;
      const actual = opened ? current(page) : await activeBook(page);
      samples.push({ slug, fraction, ...point, actual });
      if (opened) await ready(page, shelf);
    }
  }
  const misses = samples.filter((r) => r.hit !== r.slug || r.actual !== r.slug);
  t.diagnostic(JSON.stringify({ first, misses: misses.length }));
  save("covers", { first, samples });
  assertCentered(first);
  assert.deepEqual(misses, []);
});

scenario("08 · slow drag across center, reverse and release", {}, async (page, t) => {
  await ready(page, shelf);
  await page.mouse.move(756, 410);
  await page.mouse.down();
  const trace = [];
  for (const direction of [1, -1]) {
    for (let step = 0; step <= 54; step++) {
      const x = 756 - (direction === 1 ? step : 54 - step) * 4;
      await page.mouse.move(x, 410);
      trace.push(await page.locator("[data-book-slug]").evaluateAll((books, x) => ({
        x, yaw: books.slice(0, 2).map((b) => parseFloat(b.style.transform.match(/rotateY\(([-.\d]+)/)?.[1])),
        rects: books.slice(0, 2).map((b) => b.getBoundingClientRect().toJSON()),
      }), x));
    }
  }
  await page.mouse.up();
  await page.waitForTimeout(650);
  const jumps = trace.slice(1).flatMap((row, i) => row.yaw.map((value, j) => Math.abs(value - trace[i].yaw[j])));
  t.diagnostic("Largest yaw step " + Math.max(...jumps));
  save("drag", trace);
  assert.equal(current(page), shelf);
  assert.equal(await activeBook(page), routes[0]);
  assert.ok(Math.max(...jumps) < 10);
});

for (const position of ["top", "middle", "end"]) {
  scenario("09 · close from " + position, {}, async (page, t) => {
    await ready(page, shelf + "?focus=eisd-practicum");
    await page.evaluate(() => {
      window.flight = [];
      const sample = (t) => {
        const sheet = document.querySelector("[data-dossier-paper]");
        const r = sheet?.getBoundingClientRect();
        const clipped = sheet && getComputedStyle(sheet).clipPath.match(/^inset\(([-.\d]+)px/);
        window.flight.push({
          t, path: location.pathname, top: r?.top, bottom: r?.bottom, scroll: scrollY,
          visibleTop: r && r.top + Number(clipped?.[1] || 0),
          rack: Boolean(document.querySelector("[data-books-stage], [data-frozen-rack]")),
          veil: Boolean(document.querySelector("#veil.is-active")),
          closing: sheet?.dataset.relayOut,
        });
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await page.locator(selected).click();
    await page.locator(paper).waitFor();
    await page.waitForTimeout(1250);
    await page.evaluate((fraction) => {
      const sheet = document.querySelector("[data-dossier-paper]").getBoundingClientRect();
      scrollTo(0, Math.max(0, sheet.bottom - innerHeight) * fraction);
    }, { top: 0, middle: 0.5, end: 1 }[position]);
    await page.waitForTimeout(350);
    await shot(page, "close-" + position);
    await page.locator("[data-dossier-close]").click();
    await page.locator(selected).waitFor();
    await page.waitForTimeout(1100);
    const trace = await page.evaluate(() => window.flight);
    save("relay-" + position, trace);
    const paperFrames = trace.filter((r) => r.top !== undefined);
    const last = paperFrames.at(-1);
    t.diagnostic(JSON.stringify({ last, rackPresent: paperFrames.every((r) => r.rack), focus: await focused(page.locator(selected)) }));
    assert.ok(paperFrames.length > 5);
    assert.ok(last.visibleTop >= 805 - 10, "paper still visible on last frame " + last.visibleTop);
    assert.ok(paperFrames.every((r) => r.rack));
    assert.ok(!trace.some((r) => r.veil));
    assert.equal(await activeBook(page), "eisd-practicum");
    assert.ok(await focused(page.locator(selected)));
  });
}
