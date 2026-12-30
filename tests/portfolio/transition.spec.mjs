import assert from "node:assert/strict";
import { activeBook, current, fits, phone, ready, save, scenario, shot, waitFocus } from "./browser.mjs";

const shelf = "/record";
const selected = '[data-book-slug="eisd-practicum"].is-center';
const state = (page) => page.evaluate(() => ({
  path: location.pathname, history: history.length, y: scrollY,
  events: window.routeEvents, html: document.documentElement.className,
}));

scenario("A short trip away from Record reuses its 3D atlas and resumes drawing", {}, async page => {
  await page.addInitScript(() => {
    window.atlasContexts = new Set();
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      const gl = getContext.call(this, kind, ...args);
      if (kind === "webgl2" && args[0]?.powerPreference === "low-power" && gl) {
        window.atlasContexts.add(gl);
      }
      return gl;
    };
  });
  const first = page.locator("[data-book-slug].is-center [data-record-emblem] canvas");
  await ready(page, shelf);
  await first.waitFor();
  for (const target of ["/motionlab", shelf]) {
    await page.locator('.bar-nav__link[href="' + target + '"]').click();
    await settled(page, target);
  }
  await first.waitFor();
  assert.equal(await page.evaluate(() => window.atlasContexts.size), 1);
  const print = () => first.evaluate(canvas => canvas.toDataURL());
  const before = await print();
  await page.waitForTimeout(260);
  assert.notEqual(before, await print());
});

async function trace(page) {
  await page.evaluate(() => {
    window.routeEvents = [];
    for (const name of ["rh:route-cover", "rh:veil-reveal", "rh:veil-done", "popstate"]) {
      window.addEventListener(name, () => window.routeEvents.push({ name, path: location.pathname, at: performance.now() }));
    }
  });
}

async function settled(page, path) {
  await page.waitForURL(path);
  await page.waitForFunction(() => {
    const sheet = document.querySelector(".page-sheet");
    return sheet && !document.querySelector("html[data-veil-nav], html.lenis-stopped, body[data-scroll-locked], #veil.is-active") &&
      !sheet.style.transform && Number(getComputedStyle(document.querySelector("#veil-recede-dim")).opacity) === 0;
  });
  await fits(page);
}

for (const stage of ["cover", "uncover"]) {
  scenario("Back during " + stage + " from Home footer to Record", { width: 1440, height: 774 }, async (page) => {
    // Before pushState, Back should land on the entry preceding Home.
    await ready(page, "/about");
    await page.locator('.bar-nav__link[href="/"]').click();
    await settled(page, "/");
    await trace(page);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    const link = page.locator('.sticky-foot a[href="/record"]');
    await page.waitForFunction(() => {
      const link = document.querySelector('.sticky-foot a[href="/record"]');
      const r = link.getBoundingClientRect();
      return scrollY > innerHeight && link.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    });
    const before = await state(page);
    await link.click();
    const mid = await page.waitForFunction((stage) => {
      const veil = document.querySelector('#veil.is-active[data-veil-mode="nav"]');
      if (!veil) return;
      const key = stage === "cover" ? "--veil-top" : "--veil-bot";
      const percent = parseFloat(veil.style.getPropertyValue(key));
      if (percent > 0 && percent < 100) {
        const sheet = document.querySelector(".page-sheet");
        return { path: location.pathname, percent, origin: getComputedStyle(sheet).transformOrigin, scroll: scrollY };
      }
    }, stage, { timeout: 10000 });
    const during = await mid.jsonValue();
    assert.equal(during.path, stage === "cover" ? "/" : shelf);
    await page.goBack();
    const target = stage === "cover" ? "/about" : "/";
    await settled(page, target);
    await page.waitForTimeout(1250);
    const after = await state(page);
    save("back-" + stage, { before, during, after });
    if (stage === "cover") {
      const [x, y] = during.origin.split(" ").map(parseFloat);
      assert.ok(Math.abs(x - 720) < 2 && Math.abs(y - before.y - 387) < 2, during.origin);
    } else assert.ok(Math.abs(after.y - before.y) < 3, "Home should retain the footer position");
    assert.equal(after.path, target);
    assert.equal(after.history, before.history + Number(stage === "uncover"));
    assert.equal(after.events.filter((event) => event.name === "popstate").length, 1);
    assert.ok(!after.events.some((event) => event.name === "rh:veil-done"));
    await shot(page, "back-" + stage);
    await page.mouse.move(420, 320);
    await page.mouse.wheel(0, after.y > 300 ? -320 : 320);
    await page.waitForFunction((y) => Math.abs(scrollY - y) > 60, after.y);
    await page.goForward();
    await settled(page, stage === "cover" ? "/" : shelf);
    if (stage === "uncover") await page.locator("[data-books-stage]").waitFor();
  });
}

scenario("Rapid double click yields one navigation and one reader", {}, async (page) => {
  await ready(page, "/");
  await trace(page);
  const start = await state(page);
  await page.locator('.bar-nav__link[href="/record"]').dblclick({ delay: 35 });
  await settled(page, shelf);
  const entered = await state(page);
  assert.equal(entered.history, start.history + 1);
  for (const name of ["rh:route-cover", "rh:veil-reveal"]) {
    assert.equal(entered.events.filter((event) => event.name === name).length, 1);
  }
  const slug = await activeBook(page);
  await page.locator("[data-book-slug].is-center").dblclick({ delay: 35 });
  await page.locator("[data-dossier-paper]").waitFor();
  assert.equal(current(page), shelf + "/" + slug);
  await page.goBack();
  await settled(page, shelf);
  await waitFocus(page, "[data-book-slug].is-center");
  const returned = await state(page);
  save("double-click", { start, entered, returned });
  assert.equal(returned.history, start.history + 2);
  assert.equal(await activeBook(page), slug);
  assert.equal(await page.locator("[data-dossier-paper], [data-frozen-rack], [data-extracting]").count(), 0);
});

scenario("Mobile Socials reverses an in-progress opening", phone, async (page) => {
  const desk = "/id/about";
  const album = desk + "/hobby?photo=golf-swing";
  await ready(page, desk);
  await trace(page);
  const trigger = page.locator("#hobby-trigger");
  await trigger.scrollIntoViewIfNeeded();
  const before = await state(page);
  await trigger.tap();
  await waitFocus(page, "[data-close-hobby]");
  const running = await page.locator("[data-hobby-gallery]").evaluate((el) =>
    el.getAnimations({ subtree: true }).some((animation) => animation.playState === "running"));
  assert.ok(running, "the album should still be opening");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await waitFocus(page, "#hobby-trigger");
  await settled(page, desk);
  await page.goForward();
  await page.waitForURL(album);
  await waitFocus(page, "[data-close-hobby]");
  await page.goBack();
  await waitFocus(page, "#hobby-trigger");
  await settled(page, desk);
  const after = await state(page);
  save("hobby-reversal", { before, after });
  assert.equal(after.y, before.y);
  assert.equal(after.history, before.history + 1);
  assert.ok(after.events.every(({ name }) => name === "popstate"));
  assert.equal(await page.locator("[data-hobby-gallery]").count(), 0);
});

scenario("Ten shelf cycles alternating Escape and browser Back", {}, async (page, t) => {
  await ready(page, shelf + "?focus=eisd-practicum");
  await trace(page);
  const session = await page.context().newCDPSession(page);
  const baseline = await state(page);
  const samples = [];
  for (let cycle = 1; cycle <= 10; cycle++) {
    await page.locator(selected).press("Enter");
    await page.locator("[data-dossier-paper]").waitFor();
    assert.equal(current(page), shelf + "/eisd-practicum");
    if (cycle % 2) await page.keyboard.press("Escape");
    else await page.goBack();
    await waitFocus(page, selected);
    await page.locator("[data-refiling]").waitFor({ state: "detached" });
    await page.locator(selected + " [data-record-emblem] canvas").waitFor();
    const returned = await state(page);
    assert.equal(returned.path, shelf);
    assert.equal(returned.history, baseline.history + 1);
    assert.equal(await page.locator("[data-record-emblem] canvas ~ canvas").count(), 0);
    assert.equal(await page.locator("[data-dossier-paper], [data-frozen-rack], html.lenis-stopped, #veil.is-active").count(), 0);
    if ([1, 5, 10].includes(cycle)) {
      await session.send("HeapProfiler.collectGarbage");
      const { usedSize } = await session.send("Runtime.getHeapUsage");
      samples.push({ cycle, usedSize, ...await session.send("Memory.getDOMCounters") });
      save("shelf-cycles", { samples, events: returned.events });
    }
  }
  t.diagnostic(JSON.stringify(samples));
});
