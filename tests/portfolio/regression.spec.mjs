import assert from "node:assert/strict";
import { current, fits, phone, ready, scenario, shot } from "./browser.mjs";

for (const prefix of ["", "/id"]) {
  const lang = prefix ? "id" : "en";
  const options = prefix ? phone : { width: 1440, height: 774 };
  scenario("Work modes and cases " + lang, { ...options, reduce: true }, async (page) => {
    const root = prefix + "/work";
    await ready(page, root);
    const modes = page.locator(".work-mode-btn");
    for (const [index, selector] of [[1, ".wheel-open-btn"], [0, ".work-clean-row"], [2, ".work-gallery-card"]]) {
      await modes.nth(index).click();
      await page.locator(selector).first().waitFor();
      await fits(page);
      assert.equal(await page.locator(".sticky-foot").count(), 0);
      await shot(page, "work-" + lang + "-" + index);
    }
    const links = await page.locator(".work-gallery-card").evaluateAll((els) => els.map((el) => el.pathname));
    const slugs = ["obatin", "warehouse-track", "pelita-bahagia", "careercode"];
    for (const slug of slugs) {
      const path = root + "/" + slug;
      assert.ok(links.includes(path), path);
      await page.locator('.work-gallery-card[href="' + path + '"]').click();
      await page.waitForURL(path);
      await page.locator("main h1").first().waitFor();
      await fits(page);
      if (slug === "careercode") assert.match(await page.locator("main").innerText(), /pitch/i);
      await page.goBack();
      await page.waitForURL(root);
      await modes.nth(2).click();
    }
  });

  scenario("MotionLab playback and Cinema " + lang, options, async (page) => {
    await ready(page, prefix + "/motionlab");
    const rows = page.locator(".major-row__trigger");
    assert.equal(await rows.count(), 4);
    assert.equal(await page.locator(".major-tools, .major-open-direct").count(), 0);
    for (const index of [0, 1]) {
      const row = rows.nth(index);
      if (options.touch) await row.locator(".vp-video").evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      else await row.hover();
      await page.waitForFunction(({ index, touch }) => {
        const playing = document.querySelectorAll(".major-row video");
        const v = playing[0];
        return playing.length === 1 && document.querySelectorAll(".major-row")[index].contains(v) &&
          !v.paused && v.currentTime > 0 && v.muted && v.playsInline &&
          (touch ? v.src.includes("/motionlab/preview/") : v.closest(".is-highlighted"));
      }, { index, touch: options.touch });
      assert.equal(await page.locator(".cinema-dialog").count(), 0);
    }
    if (options.touch) await rows.nth(1).tap();
    else await rows.nth(1).click();
    await page.locator(".cinema-video").waitFor();
    await page.waitForFunction(() => !document.querySelector(".cinema-video")?.paused);
    assert.equal(await page.locator(".major-row video").count(), 0);
    assert.equal(await page.locator(".cinema-video").getAttribute("src"), "/media/motionlab/oprec-videotron.mp4");
    await shot(page, "cinema-" + lang);
    await page.locator(".cinema-controls .cinema-btn").first().click();
    await page.waitForFunction(() => document.querySelector(".cinema-video").paused);
    await page.locator(".cinema-rail__item").first().click();
    await page.keyboard.press("Escape");
    await page.locator(".cinema-dialog").waitFor({ state: "detached" });
    await page.waitForFunction(() => document.activeElement === document.querySelectorAll(".major-row__trigger")[1]);
    await rows.first().press("Enter");
    await page.locator(".cinema-top__actions button").click();
    await page.waitForFunction(() => document.activeElement === document.querySelector(".major-row__trigger"));
    await fits(page);
  });
}

scenario("mobile menu, language and theme", { ...phone, reduce: true }, async (page) => {
  await ready(page, "/");
  const theme = page.locator(".bar-pill--theme");
  await theme.tap();
  await page.waitForSelector('html[data-theme="light"]', { state: "attached" });
  await page.locator(".bar-pill--lang").tap();
  await page.waitForURL("/id");
  await page.locator(".bar-pill--menu").tap();
  await shot(page, "mobile-menu-id");
  await page.locator('.mobile-menu.is-open a[href="/id/record"]').tap();
  await page.waitForSelector("[data-books-stage]");
  assert.equal(current(page), "/id/record");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await fits(page);
});
