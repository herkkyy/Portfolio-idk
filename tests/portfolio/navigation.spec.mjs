import assert from "node:assert/strict";
import { scenario, save, ready, shot, activeBook, phone } from "./browser.mjs";

function watchBoot() {
  const frames = window.bootFrames = [];
  const events = window.bootEvents = [];
  for (const name of ["rh:veil-reveal", "rh:veil-done"]) {
    addEventListener(name, () => events.push({ name, at: performance.now() }));
  }
  let draws = 0;
  for (const api of [WebGLRenderingContext, WebGL2RenderingContext]) {
    for (const method of ["drawArrays", "drawElements"]) {
      const original = api.prototype[method];
      api.prototype[method] = function (...args) {
        if (this.canvas.classList.contains("veil-gl-canvas")) draws++;
        return original.apply(this, args);
      };
    }
  }
  const query = (s) => document.querySelector(s);
  function sample(t) {
    const cover = query("[data-portfolio-cover]");
    const name = query("[data-kinetic-name]");
    const stroke = query("[data-ink-study] path");
    const pair = query("[data-pair]");
    frames.push({
      t, draws, y: scrollY, building: cover?.dataset.building, top: name?.getBoundingClientRect().top,
      upper: pair?.firstElementChild.getBoundingClientRect().height,
      lower: pair?.lastElementChild.getBoundingClientRect().height,
      width: query("#top > svg:not([data-ink-study])")?.viewBox.baseVal.width,
      dash: parseFloat(stroke?.style.strokeDashoffset || "0"),
      wing: parseFloat(query('[data-ink-part="wings"] path')?.style.strokeDashoffset || "0"),
      detail: parseFloat(query('[data-ink-part="details"] path')?.style.strokeDashoffset || "0"),
      oldLoader: !!query("[data-veil-boot]")?.offsetHeight,
    });
    draws = 0;
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}

for (const n of [1, 2]) {
  scenario("07, 10 · fresh Home " + n, { fullBoot: true }, async (page, t) => {
    await page.addInitScript(watchBoot);
    await ready(page, "/");
    await page.mouse.wheel(0, 835);
    await page.mouse.click(450, 350);
    for (const key of ["PageDown", "ArrowDown", "Space", "End", "a"]) await page.keyboard.press(key);
    await page.waitForTimeout(220);
    assert.ok(await page.locator('html[data-boot-lock="home"] #top[data-building="true"]').count());
    assert.equal(await page.evaluate(() => scrollY), 0);
    await page.waitForSelector("#top[data-ready]", { timeout: 16000 });
    assert.equal(await page.locator("html[data-boot-lock],html.lenis-stopped").count(), 0);
    await page.waitForTimeout(1200);
    const trace = await page.evaluate(() => ({ frames: window.bootFrames, events: window.bootEvents }));
    save("boot-" + n, trace);
    const { frames, events } = trace;
    const rendered = frames.filter((row) => row.draws);
    const moving = frames.filter((row) => row.building === "true");
    const report = {
      events, moving: moving.length, rendered: rendered.length,
      duplicate: rendered.filter((row) => row.draws > 1).length,
    };
    t.diagnostic(JSON.stringify(report));
    await shot(page, "boot-" + n);
    assert.equal(frames.some(row => row.oldLoader), false, "Home should not flash old boot counter");
    assert.ok(moving.length > 10);
    assert.ok(moving.some(row => row.dash > 1), "ink strokes are drawn");
    assert.ok(moving.at(-1).t - moving[0].t > 13100, "opening should leave time for the drawing");
    assert.ok(moving.every(row => row.y === 0));
    const zoom = moving.filter(row => row.width > 16 && row.width < 1500);
    assert.ok(moving.some(row => row.width === 16) && moving.at(-1).width === 1500);
    assert.ok(zoom.length > 2 && zoom.every((row, i) => i === 0 || row.width >= zoom[i - 1].width));
    const halfway = zoom.find(row => row.width >= 750);
    assert.ok(zoom.some(row => row.wing > 10 && row.wing < 90 && row.detail === 100),
      "the facade is drawn before the final details");
    assert.ok(zoom.some(row => row.detail > 10 && row.detail < 90 && row.wing === 0),
      "the drawing continues through the camera move");
    assert.equal(frames.at(-1).detail, 0);
    assert.ok(halfway.t - zoom[0].t < (zoom.at(-1).t - zoom[0].t) * .35, "the camera eases into the full view");
    assert.ok(moving.some(row => row.upper > 140 && row.lower === 0), "RIZKY leads HERLY");
    assert.ok(Math.abs(frames.at(-1).upper + frames.at(-1).lower - moving.at(-1).upper - moving.at(-1).lower) < 1,
      "the letters must keep their proportions after cleanup");
    const tops = moving.map(row => row.top);
    assert.ok(Math.max(...tops) - Math.min(...tops) > 200, "title rises into view");
    if (n === 1) {
      await page.mouse.wheel(0, 145);
      await page.waitForFunction(() => scrollY > 120);
      assert.equal(await page.locator(".site-header[data-cover-nav]").count(), 1);
      await page.mouse.wheel(0, 810);
      await page.waitForFunction(() => scrollY > innerHeight);
      await page.waitForSelector(".site-header.is-scrolled:not([data-cover-nav])", { state: "attached" });
    }
    if (n === 2) {
      await page.mouse.wheel(0, 1350);
      await page.waitForFunction(() => scrollY > innerHeight);
      await page.reload({ waitUntil: "domcontentloaded" });
      await ready(page);
      assert.equal(await page.locator("[data-veil-boot]").isVisible(), false);
      await page.locator("[data-first-visit]").waitFor();
      assert.equal(await page.evaluate(() => scrollY), 0);
      assert.ok(await page.locator('html[data-boot-lock="home"]').count());
      await page.keyboard.press("Escape");
      await page.locator("#top[data-ready]").waitFor({ timeout: 800 });
      assert.equal(await page.locator("html[data-boot-lock],html.lenis-stopped").count(), 0);
    }
    assert.equal(events.filter(({ name }) => name === "rh:veil-reveal").length, 1);
    assert.equal(report.duplicate, 0, "veil rendered twice within one frame");
  });
}

scenario("Touch and wheel cannot bypass Home before or after hydration", { ...phone, fullBoot: true }, async page => {
  let hydrate;
  const gate = new Promise(resolve => { hydrate = resolve; });
  await page.route("**/*.js*", async route => {
    await gate;
    await route.continue();
  });
  const client = await page.context().newCDPSession(page);
  const swipe = async () => {
    const touch = (type, y) => client.send("Input.dispatchTouchEvent", {
      type, touchPoints: y ? [{ x: 175, y }] : [],
    });
    await touch("touchStart", 710);
    for (let y = 660; y > 220; y -= 70) await touch("touchMove", y);
    await touch("touchEnd");
    await page.waitForTimeout(130);
  };
  try {
    await page.goto("/id", { waitUntil: "commit" });
    await page.locator('html[data-boot-lock="home"] #top:not([data-ink]) [data-ink-study] path').first().waitFor();
    await swipe();
    await page.mouse.wheel(0, 780);
    await page.keyboard.press("End");
    assert.equal(await page.evaluate(() => scrollY), 0);
    await shot(page, "pre-hydration-touch");
  } finally {
    hydrate();
  }
  await ready(page);
  await page.touchscreen.tap(160, 490);
  await swipe();
  assert.equal(await page.evaluate(() => scrollY), 0);
  assert.ok(await page.locator('#top[data-ink]:not([data-ready])').count());
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("#top[data-ready]").waitFor();
  await swipe();
  await page.waitForFunction(() => scrollY > 60);
});

for (const path of ["/record", "/work"]) {
  scenario("06 · keyboard vs button " + path, {}, async (page, t) => {
    await ready(page, path);
    const read = () => path === "/record" ? activeBook(page) : page.locator(".wheel-title").innerText();
    const from = page.locator(path === "/record" ? "[data-book-slug].is-center" : ".wheel-open-btn");
    const original = await read();
    const results = [];
    for (const key of ["Meta+k", "Control+k", "click"]) {
      const click = key === "click";
      const trigger = click ? page.locator(".bar-pill--cmdk") : from;
      await trigger.focus();
      if (click) await trigger.click();
      else await page.keyboard.press(key);
      await page.keyboard.type("e");
      const instant = await page.locator(".cmdk-dialog").getAttribute("data-instant");
      const input = await page.locator(".cmdk-input").inputValue();
      for (const arrow of ["ArrowRight", "ArrowDown", "ArrowDown", "ArrowUp"]) {
        await page.keyboard.press(arrow);
      }
      await page.keyboard.press("Escape");
      await page.locator(".cmdk-dialog").waitFor({ state: "detached" });
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      const returned = await trigger.evaluate((el) => el === document.activeElement);
      results.push({ key, instant, input, returned, selection: await read() });
    }
    t.diagnostic(JSON.stringify(results));
    save("shortcuts" + path.replace("/", "-"), results);
    for (const result of results) {
      assert.equal(result.selection, original, "background moved");
      assert.equal(result.instant, String(result.key !== "click"));
      assert.equal(result.input, "e");
      assert.ok(result.returned, "focus after " + result.key);
    }
  });
}

scenario("Hard reload replays the route counter before revealing the shelf", {}, async page => {
  await ready(page, "/id/record");
  await page.addInitScript(watchBoot);
  await page.reload({ waitUntil: "domcontentloaded" });
  const layer = page.locator("#veil[data-full-boot] [data-veil-boot]");
  await layer.waitFor();
  assert.equal(await layer.locator(".veil-boot__box").textContent(), "Jejak");
  const initial = await layer.locator("[data-veil-count]").boundingBox();
  await page.waitForFunction(y => document.querySelector("[data-veil-count]").getBoundingClientRect().top < y * .2, initial.y);
  await ready(page);
  const events = await page.evaluate(() => window.bootEvents);
  assert.deepEqual(events.map(event => event.name), ["rh:veil-reveal", "rh:veil-done"]);
  assert.ok(events[0].at > 3000 && events[1].at > 4000);
  assert.equal(await layer.count(), 0);
  assert.equal(await activeBook(page), "motionlab");
});

scenario("Delayed portrait shows an odometer only while the next sheet is pending", {}, async page => {
  await page.addInitScript(() => localStorage.setItem("rh-theme", "light"));
  await ready(page, "/work");
  const gate = Promise.withResolvers();
  await page.route("**/*rizky-herly.jpg*", async route => {
    await gate.promise;
    await route.continue();
  });
  const requested = page.waitForRequest("**/*rizky-herly.jpg*");
  const layer = page.locator("#veil[data-delayed] [data-veil-boot]");
  try {
    await page.locator('.bar-nav__link[href="/about"]').click();
    await requested;
    await layer.waitFor();
    await page.waitForTimeout(280);
    assert.ok(await page.locator('#veil[data-covered="true"]').count());
    const counter = await layer.locator("[data-veil-count]").boundingBox();
    assert.ok(counter && counter.y < 680);
    await shot(page, "delayed-navigation");
  } finally {
    gate.resolve();
  }
  await page.waitForSelector("html[data-veil-nav]", { state: "detached" });
  assert.equal(await layer.count(), 0);
  assert.equal(await page.locator("html.lenis-stopped,html[data-boot-lock]").count(), 0);
});
