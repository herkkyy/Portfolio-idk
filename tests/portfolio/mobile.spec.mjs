import assert from "node:assert/strict";
import { fits, ready, scenario, shot } from "./browser.mjs";

const compact = { width: 320, height: 568, touch: true, reduce: true };
const screens = [[320, 568], [390, 844], [568, 320], [844, 390]];

async function rotate(page, width, height) {
  await page.setViewportSize({ width, height });
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
}

async function checkTargets(page, selector) {
  const clipped = await page.locator(selector).evaluateAll(nodes => nodes.filter(node => {
    const rect = node.getBoundingClientRect();
    return rect.height < 44 || rect.width < 44 || rect.top < 0 || rect.left < 0 ||
      rect.bottom > innerHeight + 1 || rect.right > innerWidth + 1;
  }).map(node => node.textContent || node.className));
  assert.deepEqual(clipped, [], JSON.stringify(page.viewportSize()));
}

scenario("Mobile menu keeps all links reachable through rotation", compact, async page => {
  await ready(page, "/id/motionlab");
  await page.locator(".bar-pill--menu").tap();
  await page.locator(".mobile-menu.is-open").waitFor();
  assert.equal(await page.locator(".mobile-menu__link").count(), 6);
  for (const [width, height] of screens) {
    await rotate(page, width, height);
    await checkTargets(page, ".mobile-menu a, .mobile-menu button");
    await fits(page);
  }
  await shot(page, "menu-landscape");
  await page.setViewportSize({ width: 960, height: 540 });
  await page.locator(".mobile-menu").waitFor({ state: "hidden" });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.locator('.bar-pill--menu[aria-expanded="false"]').waitFor();
});

scenario("Work keeps the preview and both sets of controls separate in landscape", compact, async page => {
  await ready(page, "/id/work");
  for (const [width, height] of [[568, 320], [844, 390]]) {
    await rotate(page, width, height);
    const preview = page.locator(".wheel-card.is-center .wheel-card__frame");
    await preview.tap({ trial: true });
    const frame = await preview.boundingBox();
    const actions = await page.locator(".wheel-actions").boundingBox();
    const dock = await page.locator(".work-mode-dock").boundingBox();
    assert.ok(frame.height > 100 && frame.x + frame.width <= actions.x);
    assert.ok(Math.max(frame.y + frame.height, actions.y + actions.height) <= dock.y);
    await checkTargets(page, ".wheel-actions > *, .work-mode-btn");
    await fits(page);
    await shot(page, "work-landscape-" + width);
  }
});

scenario("MotionLab contains portrait and wide reels with touch controls onscreen", compact, async page => {
  await ready(page, "/id/motionlab");
  await page.locator(".major-row__trigger").nth(3).tap();
  for (const aspect of ["vertical", "wide"]) {
    if (aspect === "wide") await page.locator(".cinema-rail__item").first().tap();
    const stage = page.locator(".cinema-stage.is-" + aspect);
    await stage.waitFor();
    await page.waitForFunction(() => document.querySelector(".cinema-video")?.videoWidth > 0);
    for (const [width, height] of screens) {
      await rotate(page, width, height);
      const box = await stage.boundingBox();
      const video = await stage.locator("video").boundingBox();
      assert.ok(video.height > 120 && video.x >= box.x - 1 && video.y >= box.y - 1);
      assert.ok(video.x + video.width <= box.x + box.width + 1);
      assert.ok(video.y + video.height <= box.y + box.height + 1);
      await checkTargets(page, ".cinema-btn, .cinema-scrubber, .cinema-rail__item");
      if (width === 320 || width === 568) await shot(page, "screening-" + aspect + "-" + width);
    }
  }
  await page.locator(".cinema-top__actions button").tap();
  await page.locator(".cinema-dialog").waitFor({ state: "detached" });
});
