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
  await page.locator(selected + "[style]").waitFor();
  const first = await center(page.locator(selected + " .book-3d__cover"));
  const samples = [];
  for (const slug of routes) {
    const idx = routes.indexOf(slug);
    const nearby = routes[idx ? idx - 1 : 1];
    for (const fraction of [0.2, 0.5, 0.8]) {
      await page.mouse.move(10, 100);
      const neighbor = page.locator('[data-book-slug="' + nearby + '"]');
      await neighbor.focus();
      assertCentered(await center(neighbor));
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

for (const width of [1024, 1512]) {
  scenario("Long contents scroll independently of the article at " + width, { width, height: 410 }, async (page) => {
    await ready(page, shelf + "/motionlab");
    const mobile = width <= 1350;
    if (mobile) await page.locator(".dossier-mobile-toc__btn").click();
    const rail = page.locator(mobile ? ".dossier-mobile-toc__menu" : "[data-dossier-toc]");
    await rail.hover();
    const top = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, 450);
    await page.waitForFunction(() => [...document.querySelectorAll(".dossier-mobile-toc__menu, [data-dossier-toc]")]
      .some((el) => el.scrollTop > 0));
    assert.equal(await page.evaluate(() => scrollY), top);
    await rail.locator(".dossier-toc__link").last().click();
    await page.waitForFunction(() => document.querySelector("#sec-links") === document.activeElement && scrollY > 0);
  });
}

scenario("Reader progress follows document reflow and reaches Produktifkuy tools at End", {}, async (page) => {
  await ready(page, shelf + "/produktifkuy");
  const read = () => page.locator(".dossier-mobile-toc__pct").textContent();
  await page.waitForFunction(() => document.querySelector(".dossier-toc__link[aria-current]"));
  await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2));
  await page.waitForFunction(() => document.querySelector(".dossier-mobile-toc__pct").textContent === "50%");
  await page.setViewportSize({ width: 1060, height: 620 });
  await page.waitForFunction(() => {
    const pct = Math.round(100 * scrollY / (document.documentElement.scrollHeight - innerHeight));
    return document.querySelector(".dossier-mobile-toc__pct").textContent === pct + "%";
  });
  assert.notEqual(await read(), "50%");
  await page.keyboard.press("End");
  await page.waitForFunction(() => document.querySelector(".dossier-mobile-toc__pct").textContent === "100%");
  assert.equal(await page.locator(".dossier-mobile-toc__curr").innerText(), "Tools");
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(250);
  assert.equal(await read(), "100%");
  assert.equal(await page.locator(".sticky-foot, [data-sheet-edge]").count(), 0);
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
        const book = document.querySelector("[data-book-slug].is-refiling");
        let clearance;
        if (book) {
          const insert = book.querySelector("[data-book-sheet]");
          const cover = book.querySelector(".book-3d__cover");
          const page = new DOMMatrix(getComputedStyle(insert).transform);
          const hinge = new DOMMatrix(getComputedStyle(cover).transform).m43;
          const nearest = page.m43 + Math.abs(page.m13) * insert.offsetWidth / 2 + Math.abs(page.m23) * insert.offsetHeight / 2;
          clearance = hinge - nearest;
        }
        window.flight.push({
          t, path: location.pathname, top: r?.top, bottom: r?.bottom, scroll: scrollY,
          visibleTop: r && r.top + Number(clipped?.[1] || 0),
          rack: Boolean(document.querySelector("[data-books-stage], [data-frozen-rack]")),
          veil: Boolean(document.querySelector("#veil.is-active")),
          closing: sheet?.dataset.relayOut,
          clearance,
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
    const gaps = trace.filter(r => r.clearance !== undefined).map(r => r.clearance);
    assert.ok(gaps.length > 1, "captured the sheet returning to its sleeve");
    assert.ok(Math.min(...gaps) > 0, "the insert crossed the front cover by " + -Math.min(...gaps) + "px");
    assert.equal(await activeBook(page), "eisd-practicum");
    assert.ok(await focused(page.locator(selected)));
  });
}

scenario("The sleeve tracks the notch, and the side covers share a vanishing point", {}, async page => {
  await ready(page, "/record?focus=daspro-sql");
  const book = page.locator(selected);
  const box = await book.boundingBox();
  const offset = () => book.locator("[data-book-sheet]").evaluate(el =>
    new DOMMatrix(getComputedStyle(el).transform).m41 / el.offsetWidth);
  const reach = async x => {
    await page.mouse.move(box.x + box.width * x, box.y + box.height * .52, { steps: 8 });
    await page.waitForTimeout(760);
    return offset();
  };
  const yaw = await page.locator("[data-book-slug]").evaluateAll(books =>
    books.map(book => parseFloat(book.style.transform.match(/rotateY\(([-.\d]+)/)[1])));
  assert.ok(yaw[2] > yaw[4] && yaw[4] > 40 && Math.abs(yaw[3]) < 1);
  const spine = await page.locator("[data-book-slug] .book-3d__spine").nth(4).boundingBox();
  assert.ok(spine.width > 8, "A turned book shows the depth of its spine");
  assert.ok(Math.abs(await reach(.5)) < .03);
  assert.ok(await reach(.98) > .72);
  await shot(page, "notch");
  assert.ok(Math.abs(await reach(.45)) < .03);
});
