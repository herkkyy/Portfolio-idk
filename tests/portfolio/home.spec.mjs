import assert from "node:assert/strict";
import { fits, phone, ready, save, scenario, scroll, shot } from "./browser.mjs";

async function inkWidth(page, name) {
  const png = await shot(page, name);
  return page.locator("[data-kinetic-name]").evaluate(async (box, src) => {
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
      if (pixels[i] < 40 && pixels[i + 1] < 40 && pixels[i + 2] < 40) columns[(i / 4) % innerWidth]++;
    }
    const ink = (c) => c > rect.height * .07;
    return (columns.findLastIndex(ink) - columns.findIndex(ink) + 1) / innerWidth;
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
    assert.ok(ink > 0.9 && ink < 1, "Name should fill the width");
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

scenario("10 · Escape skips the drawing after a blocked wheel gesture, resize and reshape both lines", { fullBoot: true }, async (page) => {
  await ready(page, "/");
  await page.mouse.wheel(0, 380);
  await page.waitForTimeout(220);
  assert.equal(await page.locator(".hero-section").getAttribute("data-building"), "true");
  assert.equal(await page.evaluate(() => scrollY), 0);
  await page.keyboard.press("Escape");
  await page.waitForSelector('.hero-section[data-building="false"]', { timeout: 800 });
  await page.mouse.wheel(0, 380);
  await page.waitForFunction(() => scrollY > 200);
  await page.mouse.wheel(0, -800);
  await page.waitForFunction(() => scrollY === 0);
  await page.setViewportSize({ width: 1440, height: 774 });
  const box = page.locator("[data-kinetic-name]");
  const rect = await box.boundingBox();
  const pair = box.locator("[data-pair]").first().locator("svg");
  const heights = () => pair.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().height));
  assert.deepEqual(await box.locator("[data-letter]").evaluateAll(nodes => nodes.map(n => n.dataset.letter)),
    ["R", "H", "I", "E", "Z", "R", "K", "L", "Y", "Y"]);
  await page.mouse.move(10, 10);
  await page.waitForTimeout(780);
  const original = await heights();
  await page.mouse.move(rect.x + rect.width * .82, rect.y + rect.height * .8, { steps: 15 });
  await page.waitForTimeout(600);
  const moved = await heights();
  assert.ok(moved[0] < original[0] - 20 && moved[1] > original[1] + 20);
  assert.ok(Math.abs(moved[0] + moved[1] - original[0] - original[1]) < 1);
  await shot(page, "name-hover");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(150);
  assert.ok(Math.abs((await heights())[0] - original[0]) < 1);
  await page.locator(".hero-section button").click();
  await page.waitForFunction(() => scrollY >= innerHeight - 2);
});
