import assert from "node:assert/strict";
import { fits, phone, ready, scenario, scroll, shot } from "./browser.mjs";

scenario("Moving over the footer above the letters paints the wordmark", {}, async page => {
  await ready(page, "/about");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const mark = page.locator(".fluid-wordmark.is-gl-ready");
  await mark.waitFor();
  const strip = await mark.boundingBox();
  const email = await page.locator(".sticky-foot__email").boundingBox();
  const y = email.y + email.height / 2;
  assert.ok(y > 0 && y < strip.y);
  await page.mouse.move(email.x, y);
  await page.mouse.move(email.x + email.width * .65, y, { steps: 10 });
  const png = await page.screenshot({ clip: strip });
  const color = await page.evaluate(async data => {
    const image = await createImageBitmap(await (await fetch(data)).blob());
    const context = document.createElement("canvas").getContext("2d");
    context.drawImage(image, 0, 0, 150, 50);
    const pixels = context.getImageData(0, 0, 150, 50).data;
    return pixels.some((r, i) => i % 4 === 0 && Math.abs(r - pixels[i + 2]) > 50);
  }, "data:image/png;base64," + png.toString("base64"));
  assert.ok(color);
});

scenario("Footer keeps space for both hands and the whole signature", {
  width: 1508, height: 861, dpr: 2,
}, async page => {
  await ready(page, "/about");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const hands = await page.locator(".sticky-foot__hands").boundingBox();
  const mark = await page.locator(".fluid-wordmark").boundingBox();
  assert.ok(Math.abs(hands.height - 313) < 5, JSON.stringify(hands));
  assert.ok(Math.abs(mark.height - 263) < 3, JSON.stringify(mark));
  assert.ok(Math.abs(mark.width - 1428) < 3);
  assert.ok(Math.abs(mark.y + mark.height - 861) < 2);
  const font = await page.locator(".fluid-wordmark__dom").evaluate(el => {
    const style = getComputedStyle(el);
    return [style.fontFamily, style.fontWeight];
  });
  assert.match(font[0], /bricolage/i);
  assert.equal(font[1], "800");
  await page.locator(".fluid-wordmark.is-gl-ready").waitFor();
  const png = await page.locator(".fluid-wordmark").screenshot();
  const edges = await page.evaluate(async data => {
    const image = await createImageBitmap(await (await fetch(data)).blob());
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    const bright = x => ctx.getImageData(x, 0, 1, image.height).data
      .some((channel, i) => i % 4 !== 3 && channel > 80);
    return [bright(0), bright(image.width - 1)];
  }, "data:image/png;base64," + png.toString("base64"));
  assert.deepEqual(edges, [false, false], "Letter outlines must fit inside the canvas");
});

scenario("Short landscape screens can reach the footer without the dock covering it", {
  width: 568, height: 320, touch: true, noGL: true,
}, async page => {
  await ready(page, "/about");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.locator(".site-header.is-away").waitFor({ state: "attached" });
  await page.locator(".quick-dock.is-visible").waitFor({ state: "detached" });
  await page.locator(".fluid-wordmark__dom").waitFor();
  await fits(page);
  await page.locator(".sticky-foot__top-btn").click();
  await page.waitForFunction(() => scrollY === 0);
});

scenario("Resizing at the bottom keeps the header off the email until an upward scroll", phone, async page => {
  await ready(page, "/about");
  await page.setViewportSize({ width: 390, height: 730 });
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.locator(".site-header.is-away").waitFor({ state: "attached" });
  const before = await page.evaluate(() => scrollY);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(previous => scrollY < previous - 6, before);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await page.locator(".site-header.is-away").count(), 1);
  await page.evaluate(() => scrollBy(0, -120));
  await page.locator(".site-header:not(.is-away)").waitFor({ state: "attached" });
});

for (const size of [phone, { width: 320, height: 700, touch: true }, { width: 1512, height: 805 },
  { width: 1440, height: 774 }, { width: 1440, height: 879 }, { width: 1440, height: 880 }]) {
  const key = size.width + "-" + size.height;
  scenario("footer " + key, size, async (page) => {
    for (const path of ["/", "/about"]) {
      await ready(page, path);
      if (path === "/") {
        await scroll(page, ".outro-band");
        const ticker = page.locator(".outro-marquee-bar");
        const state = await ticker.getAttribute("aria-pressed");
        const box = await ticker.boundingBox();
        await ticker.click({ position: { x: box.width * 0.12, y: box.height / 2 } });
        assert.notEqual(await ticker.getAttribute("aria-pressed"), state);
        await ticker.press("Space");
        assert.equal(await ticker.getAttribute("aria-pressed"), state);
        await shot(page, "outro-" + key);
      }
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(240);
      await fits(page);
      if (path === "/") await shot(page, "footer-" + key);
      const email = page.locator(".sticky-foot__email");
      const box = await email.boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= size.width + 1);
      assert.equal(await email.getAttribute("href"), "mailto:rizkyherly14@gmail.com");
      assert.equal(await email.innerText(), "rizkyherly14@gmail.com");
      assert.equal(await page.locator(".sticky-foot__copy-chip").count(), 0);
      assert.equal(await page.locator(".quick-dock.is-visible").count(), 0);
      await page.locator(".sticky-foot__cmdk").click();
      await page.locator(".cmdk-input").waitFor();
      await page.keyboard.press("Escape");
      await page.locator(".cmdk-dialog").waitFor({ state: "detached" });
      await page.locator(".sticky-foot__top-btn").click();
      await page.waitForFunction(() => scrollY === 0);
      await page.waitForSelector("main:focus");
    }
  });
}
