import assert from "node:assert/strict";
import { fits, phone, ready, scenario, shot } from "./browser.mjs";

async function centerPreview(page, selector, index) {
  const target = page.locator(selector).nth(index);
  await target.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForFunction(({ selector, index }) => {
    const video = document.querySelectorAll(selector)[index].querySelector("video[data-playing]");
    return video && !video.paused && video.currentTime > .05 && video.muted && video.playsInline;
  }, { selector, index });
  assert.equal(await page.locator("video").count(), 1);
}

scenario("Home previews follow the visible mobile thumbnail without a tap", phone, async page => {
  await ready(page, "/");
  await page.keyboard.press("Escape");
  await page.locator("#top[data-ready]").waitFor();
  const selector = ".work-clean-row__mobile";
  assert.equal(await page.locator("video").count(), 0);
  for (const index of [0, 1, 2]) await centerPreview(page, selector, index);
  await shot(page, "selected-work-mobile");
  await page.locator(selector).last().evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForFunction(() => !document.querySelector("video"));
  await fits(page);
});

scenario("Touch previews yield to the menu and the original portrait reel", phone, async page => {
  await ready(page, "/motionlab");
  await centerPreview(page, ".major-row__screen", 3);
  const card = page.locator(".major-row__trigger").last();
  const preview = card.locator("video");
  assert.match(await preview.getAttribute("src"), /preview\/hari-h-reel\.mp4$/);
  await shot(page, "motionlab-portrait-mobile");
  await page.locator(".quick-dock.is-visible .quick-dock__menu, .site-header:not(.is-away) .bar-pill--menu").first().tap();
  await page.waitForFunction(() => !document.querySelector(".major-row video"));
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => document.querySelector(".major-row video")?.currentTime > 0);
  await card.tap();
  await page.locator(".cinema-video").waitFor();
  assert.equal(await page.locator(".major-row video").count(), 0);
  assert.equal(await page.locator(".cinema-video").getAttribute("src"), "/media/motionlab/hari-h-reel.mp4");
  await fits(page);
});

for (const reduce of [false, true]) {
  scenario("No autoplay requests with " + (reduce ? "reduced motion" : "Save-Data"), { ...phone, reduce }, async page => {
    const requests = [];
    page.on("request", req => { if (req.url().endsWith(".mp4")) requests.push(req.url()); });
    if (!reduce) await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
    await ready(page, "/id/motionlab");
    await page.locator(".major-row__screen").nth(1).evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(650);
    assert.deepEqual(requests, []);
    await page.locator(".major-row__trigger").nth(1).tap();
    await page.waitForFunction(() => document.querySelector(".cinema-video")?.videoWidth > 0);
  });
}
