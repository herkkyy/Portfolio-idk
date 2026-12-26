import assert from "node:assert/strict";
import { scenario, save, ready, shot, activeBook } from "./browser.mjs";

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
    const travel = query("[data-veil-travel]");
    const counter = query("[data-veil-count]");
    const box = query(".build-box");
    const say = query(".sb-ghost__say");
    const row = { t, draws };
    draws = 0;
    if (travel?.offsetHeight && getComputedStyle(travel).opacity > 0.01) {
      row.y = counter.getBoundingClientRect().y;
      row.strip = query("[data-veil-strip]").style.transform;
    }
    if (box) {
      row.building = query(".hero-section").dataset.building;
      row.width = box.getBoundingClientRect().width;
      row.dash = query(".hero-underline path")?.style.strokeDashoffset;
      row.say = say?.textContent;
      row.ghosts = [...document.querySelectorAll(".sb-ghost")].map((ghost) => {
        const { x, y } = ghost.getBoundingClientRect();
        return { x, y };
      });
    }
    frames.push(row);
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}

for (const n of [1, 2]) {
  scenario("07, 10 · fresh Home " + n, { fullBoot: true }, async (page, t) => {
    await page.addInitScript(watchBoot);
    await ready(page, "/");
    await page.waitForFunction(() => document.querySelector(".hero-section").dataset.building === "false");
    await page.waitForTimeout(1200);
    const trace = await page.evaluate(() => ({ frames: window.bootFrames, events: window.bootEvents }));
    save("boot-" + n, trace);
    const { frames, events } = trace;
    const counter = frames.filter((row) => row.y !== undefined);
    const jump = Math.max(...counter.slice(1).map((row, i) => row.y - counter[i].y));
    const rendered = frames.filter((row) => row.draws);
    const start = frames.findIndex((row) => row.building === "true");
    const readyAt = frames.slice(start).find((row) => row.building === "false")?.t;
    const hint = frames.find((row) => /ready.*drag/i.test(row.say))?.t;
    const report = {
      jump, readyAt, hint, events, rendered: rendered.length,
      draws: rendered.reduce((sum, row) => sum + row.draws, 0),
      duplicate: rendered.filter((row) => row.draws > 1).length,
    };
    t.diagnostic(JSON.stringify(report));
    await shot(page, "boot-" + n);
    if (n === 2) {
      await page.reload({ waitUntil: "domcontentloaded" });
      await ready(page);
      assert.equal(await page.locator("[data-veil-boot]").isVisible(), false);
    }
    assert.ok(counter.length > 10 && jump < 4, "counter jump " + jump);
    assert.ok(start >= 0 && readyAt && (!hint || hint >= readyAt), "early drag hint");
    assert.equal(events.filter(({ name }) => name === "rh:veil-reveal").length, 1);
    assert.equal(report.duplicate, 0, "veil rendered twice within one frame");
  });
}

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
