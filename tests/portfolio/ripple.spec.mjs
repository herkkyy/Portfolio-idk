import assert from "node:assert/strict";
import { phone, ready, scenario, shot } from "./browser.mjs";

async function paper(page, path) {
  await page.addInitScript(() => {
    localStorage.setItem("rh-theme", "light");
    window.ink = { frames: 0, rings: [] };
    for (const type of [WebGLRenderingContext, WebGL2RenderingContext]) {
      const draw = type.prototype.drawArrays;
      type.prototype.drawArrays = function (...args) {
        draw.apply(this, args);
        if (this.canvas.className !== "paper-ripple-gl" || this.getParameter(this.FRAMEBUFFER_BINDING)) return;
        window.ink.frames++;
        const program = this.getParameter(this.CURRENT_PROGRAM);
        const count = this.getUniformLocation(program, "uRingCount");
        if (count && !this.getUniform(program, count)) return;
        const location = this.getUniformLocation(program, "uRings[0]");
        if (!location) return;
        const [x, y, radius] = this.getUniform(program, location);
        if (radius > 0) window.ink.rings.push({ x, y, radius });
      };
    }
  });
  await ready(page, path);
  await page.locator(".paper-ripple-gl").waitFor();
}

scenario("MotionLab paper responds to presses, rests, and leaves screening controls alone", { height: 861, dpr: 2 }, async (page) => {
  await paper(page, "/motionlab");
  await page.mouse.click(1100, 255);
  await page.waitForFunction(() => window.ink.rings.length > 3);
  const samples = await page.evaluate(() => window.ink.rings);
  assert.ok(samples.every(({ x, y }) => Math.abs(x - 1100) < 1 && Math.abs(y - 255) < 1));
  assert.ok(samples.at(-1).radius > samples[0].radius);
  await shot(page, "motionlab-wave");
  await page.waitForTimeout(2100);
  const settled = await page.evaluate(() => window.ink.frames);
  await page.waitForTimeout(180);
  assert.equal(await page.evaluate(() => window.ink.frames), settled);
  await page.evaluate(() => { window.ink.rings = []; });
  await page.locator(".major-row__trigger").first().click();
  await page.locator(".cinema-dialog").waitFor();
  assert.deepEqual(await page.evaluate(() => window.ink.rings), []);
});

scenario("A touch on scrolled paper ripples at the finger, without blocking native scroll", phone, async (page) => {
  await paper(page, "/id/motionlab");
  await page.evaluate(() => window.scrollTo(0, 550));
  await page.waitForFunction(() => scrollY > 500);
  await page.touchscreen.tap(6, 412);
  await page.waitForFunction(() => window.ink.rings.length > 1);
  const { x, y } = await page.evaluate(() => window.ink.rings[0]);
  assert.ok(Math.abs(x - 6) < 1 && Math.abs(y - 412) < 1);
  await shot(page, "motionlab-wave-touch");
});

scenario("Dragging Work leaves the paper alone and navigation suspends the shader", { height: 861 }, async (page) => {
  await paper(page, "/work");
  await page.mouse.move(700, 155);
  await page.mouse.down();
  await page.mouse.move(700, 335, { steps: 8 });
  await page.mouse.up();
  await page.waitForSelector('[data-project="04"]');
  assert.deepEqual(await page.evaluate(() => window.ink.rings), []);
  await page.mouse.click(700, 155);
  await page.waitForFunction(() => window.ink.rings.length > 2);
  await page.locator('.bar-nav__link[href="/motionlab"]').click();
  await page.waitForSelector("html[data-veil-nav]");
  const count = await page.evaluate(() => window.ink.frames);
  await page.mouse.move(900, 300, { steps: 6 });
  assert.equal(await page.evaluate(() => window.ink.frames), count);
  await page.waitForURL("/motionlab");
  await page.waitForSelector("html[data-veil-nav]", { state: "detached" });
  await page.mouse.click(1100, 255);
  await page.waitForFunction(() => window.ink.rings.some(({ x }) => x === 1100));
});

scenario("Reduced motion keeps the paper static", { reduce: true }, async (page) => {
  await ready(page, "/motionlab");
  await page.mouse.click(1100, 255);
  assert.equal(await page.locator(".paper-ripple-gl").count(), 0);
});
