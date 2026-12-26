import assert from "node:assert/strict";
import { fits, phone, ready, save, scenario, scroll, shot } from "./browser.mjs";

async function inkWidth(page, name) {
  const png = await shot(page, name);
  return page.locator(".build-box").evaluate(async (box, src) => {
    const bitmap = await createImageBitmap(await (await fetch(src)).blob());
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    ctx.drawImage(bitmap, 0, 0, innerWidth, innerHeight);
    const rect = box.getBoundingClientRect();
    const pixels = ctx.getImageData(0, rect.top, innerWidth, rect.height).data;
    const columns = new Uint32Array(innerWidth);
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 2] - Math.max(pixels[i], pixels[i + 1]) > 75) columns[(i / 4) % innerWidth]++;
    }
    const threshold = (c) => c > rect.height * 0.07;
    return (columns.findLastIndex(threshold) - columns.findIndex(threshold) + 1) / innerWidth;
  }, "data:image/png;base64," + png.toString("base64"));
}

for (const size of [phone, { width: 320, touch: true }, { width: 899 }, { width: 900 }, { width: 1440, height: 774 }, { width: 1512 }]) {
  scenario("01, 02, 11, 12 · Home " + size.width, size, async (page, t) => {
    await ready(page, "/id");
    await page.waitForSelector('.hero-section[data-building="false"]');
    await page.waitForTimeout(1100);
    const ink = await inkWidth(page, "home-id-" + size.width);
    const hud = await page.locator(".site-header").textContent();
    const links = await page.locator(".team-principle-row").evaluateAll((els) => els.map((el) => el.pathname));
    const staticLabels = await page.locator("main").evaluate((el) => el.textContent.match(/88 px|Desktop\s*1440/i)?.[0]);
    await scroll(page, ".derweg-step:last-child");
    await page.waitForTimeout(900);
    await shot(page, "process-" + size.width);
    const opacity = await page.locator(".derweg-step").evaluateAll((els) => els.map((el) => Number(getComputedStyle(el).opacity)));
    const report = { ink, links, staticLabels, opacity };
    save("home-" + size.width, report);
    t.diagnostic(JSON.stringify(report));
    await fits(page);
    assert.deepEqual(opacity, [1, 1, 1, 1, 1]);
    assert.doesNotMatch(hud, /FPS/i);
    assert.equal(staticLabels, undefined);
    assert.deepEqual(links.sort(), ["/id/motionlab", "/id/work/careercode", "/id/work/warehouse-track"]);
    assert.ok(ink > 0.5 && ink < 1, "Check wordmark screenshot");
  });
}

scenario("05 · reduced motion before load, on reload and live", { reduce: true }, async (page) => {
  await ready(page, "/");
  const states = [];
  for (const phase of ["first", "reload", "live"]) {
    if (phase !== "first") {
      if (phase === "live") await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.reload({ waitUntil: "domcontentloaded" });
      await ready(page);
      if (phase === "live") await page.emulateMedia({ reducedMotion: "reduce" });
    }
    await page.waitForTimeout(180);
    states.push(await page.locator(".hero-section").getAttribute("data-building"));
    await shot(page, "reduce-" + phase);
  }
  assert.deepEqual(states, ["false", "false", "false"]);
  await scroll(page, ".derweg-step:last-child");
  assert.equal(await page.locator(".derweg-step").evaluateAll((els) =>
    els.filter((el) => Number(getComputedStyle(el).opacity) === 1).length), 5);
});

scenario("10 · early scroll, resize and drag", {}, async (page) => {
  await ready(page, "/");
  await page.mouse.wheel(0, 380);
  await page.waitForSelector('.hero-section[data-building="false"]', { timeout: 800 });
  await page.mouse.wheel(0, -800);
  await page.waitForFunction(() => scrollY === 0);
  await page.setViewportSize({ width: 1440, height: 774 });
  const box = page.locator(".build-box");
  await box.hover();
  const size = await box.boundingBox();
  const handle = page.locator('[data-handle="se"]');
  const rect = await handle.boundingBox();
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await page.mouse.down();
  await page.mouse.move(size.x + size.width * 0.75, size.y + size.height * 0.8, { steps: 14 });
  assert.ok((await box.boundingBox()).width < size.width * 0.9);
  await page.mouse.up();
  await page.waitForTimeout(1250);
  assert.ok(Math.abs((await box.boundingBox()).width - size.width) < 2);
});
