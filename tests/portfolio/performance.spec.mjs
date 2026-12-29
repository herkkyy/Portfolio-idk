import assert from "node:assert/strict";
import { ready, save, scenario } from "./browser.mjs";

function sampleReader() {
  const report = window.readerProfile = { longFrames: [], frames: [], gl: [], svgCalls: 0, svgMs: 0 };
  const point = SVGGeometryElement.prototype.getPointAtLength;
  SVGGeometryElement.prototype.getPointAtLength = function (...args) {
    const start = performance.now();
    const sample = point.apply(this, args);
    report.svgMs += performance.now() - start;
    report.svgCalls++;
    return sample;
  };
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...args) {
    if (!type.includes("webgl")) return original.call(this, type, ...args);
    const start = performance.now();
    const context = original.call(this, type, ...args);
    const call = { start, duration: performance.now() - start, type };
    report.gl.push(call);
    requestAnimationFrame(() => { call.owner = this.className || this.parentElement?.className; });
    return context;
  };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      report.longFrames.push({
        start: entry.startTime, duration: entry.duration,
        scripts: entry.scripts.map(({ duration, sourceURL, sourceFunctionName, forcedStyleAndLayoutDuration }) =>
          ({ duration, sourceURL, sourceFunctionName, forcedStyleAndLayoutDuration })),
      });
    }
  }).observe({ type: "long-animation-frame" });
  let previous = performance.now();
  function tick() {
    const now = performance.now();
    if (report.click) {
      const paper = document.querySelector("[data-dossier-paper]");
      const close = document.querySelector("[data-dossier-close]");
      const elapsed = now - report.click;
      if (document.querySelector("[data-extracting]")) report.firstChange ??= elapsed;
      if (location.pathname.endsWith("/eisd-practicum")) report.url ??= elapsed;
      if (paper && paper.getBoundingClientRect().top < innerHeight) report.paper ??= elapsed;
      if (close && getComputedStyle(close).opacity > 0.9) {
        const r = close.getBoundingClientRect();
        if (close.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) {
          report.closeHit ??= elapsed;
        }
      }
      report.frames.push({ elapsed, duration: now - previous });
      if (elapsed > 1700 && report.paper && !document.querySelector('[data-relay-in="true"]')) {
        report.done = true;
        return;
      }
    }
    previous = now;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  addEventListener("click", (e) => {
    if (!e.target.closest('[data-book-slug="eisd-practicum"]')) return;
    performance.clearResourceTimings();
    report.click = performance.now();
  }, true);
}

scenario("The letter draws ink without sampling the live SVG on open", { height: 861 }, async (page) => {
  await page.addInitScript(sampleReader);
  await ready(page, "/about");
  await page.locator('[data-slot="postcard"] [data-open-object]').click();
  await page.locator('[data-open-panel="letter"]').click();
  await page.waitForFunction(() => {
    const canvas = document.querySelector(".signature__ink");
    if (!canvas) return false;
    const { width, height } = canvas;
    const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;
    return pixels.some((value, index) => index % 4 === 3 && value > 100 && (index >> 2) % width > width * .9);
  }, null, { polling: 150 });
  assert.equal(await page.evaluate(() => window.readerProfile.svgCalls), 0);
});

const runs = Number(process.env.REPEATS || 5);
const measurements = { cold: [], warm: [] };
const summary = {};
for (let i = 0; i < runs; i++) {
  scenario("EISD fresh context " + (i + 1), {}, async (page, t) => {
    await page.addInitScript(sampleReader);
    for (const cache of ["cold", "warm"]) {
      await ready(page, "/record?focus=eisd-practicum");
      const button = page.locator('[data-book-slug="eisd-practicum"].is-center');
      await button.hover();
      await page.waitForTimeout(450);
      await button.click();
      await page.waitForFunction(() => window.readerProfile.done, null, { timeout: 12000 });
      const result = await page.evaluate(() => ({
        ...window.readerProfile,
        resources: performance.getEntriesByType("resource").map(({ name, transferSize }) => ({ name, transferSize })),
      }));
      save("eisd-" + cache + "-" + (i + 1), result);
      const { firstChange, url, paper, closeHit } = result;
      const durations = result.frames.map((f) => f.duration);
      const row = {
        firstChange, url, paper, closeHit, worstMs: Math.max(...durations),
        over50: durations.filter((x) => x > 50).length,
        bytesAfterClick: result.resources.reduce((sum, r) => sum + r.transferSize, 0),
      };
      measurements[cache].push(row);
      t.diagnostic(cache + " " + JSON.stringify(row));
      summary[cache] = {};
      for (const field of Object.keys(row)) {
        const sorted = measurements[cache].map((r) => r[field]).sort((a, b) => a - b);
        summary[cache][field] = { median: sorted[Math.floor(sorted.length / 2)], worst: sorted.at(-1) };
      }
      save("eisd", { summary, measurements });
      assert.ok(paper > 0 && closeHit > 0 && url > 0, "Paper and close action must be reachable");
    }
  });
}
