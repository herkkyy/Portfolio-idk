import assert from "node:assert/strict";
import { fits, phone, ready, save, scenario, scroll, shot } from "./browser.mjs";

for (const [lang, options] of [["en", {}], ["id", phone]]) {
  scenario("eight moments forward and reverse " + lang, options, async (page, t) => {
    await ready(page, lang === "id" ? "/id" : "/");
    const frames = page.locator("[data-moment]");
    assert.equal(await frames.count(), 8);
    assert.deepEqual(await page.locator("#process, #moments, .outro-band").evaluateAll((els) =>
      els.map((el) => el.id || el.classList[0])), ["process", "moments", "outro-band"]);
    const media = () => page.evaluate(() => performance.getEntriesByType("resource")
      .filter((r) => /\.(webp|mp4|webm|svg)/.test(r.name))
      .map((r) => [new URL(r.name).pathname, r.transferSize]));
    const initial = await media();
    assert.ok(initial.every(([url]) => !/\/emblems\/|\/hobby\/|\/documentation\/.*-1600/.test(url)));
    const selected = page.locator("#work .work-clean-row").first();
    await selected.scrollIntoViewIfNeeded();
    const passing = await media();
    if (!options.touch) await selected.hover();
    await selected.focus();
    await page.waitForTimeout(500);
    const hover = await media();
    await page.mouse.move(0, 0);
    const samples = [];
    for (const index of [-1, 0, 1, 2, 3, 4, 5, 6, 7, 3, 1, 7]) {
      await page.locator("#moments").evaluate((section, index) => {
        const fraction = index < 0 ? 0 : (index + 1.12) / 9.12;
        window.scrollTo(0, section.getBoundingClientRect().top + scrollY + (section.offsetHeight - innerHeight) * fraction);
      }, index);
      await page.waitForTimeout(160);
      const sample = await frames.evaluateAll((els) => els.map((el) => {
        const img = el.querySelector("img");
        const caption = el.querySelector("figcaption");
        const rect = img.getBoundingClientRect();
        return {
          id: el.dataset.moment, visible: el.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
          width: rect.width, alt: img.alt, natural: img.naturalWidth,
          caption: caption.innerText, opacity: Number(getComputedStyle(caption).opacity),
        };
      }));
      samples.push({ index, sample });
      if ([-1, 0, 3, 7].includes(index)) await shot(page, "moments-" + lang + "-" + index);
    }
    save("moments-" + lang, { initial, passing, hover, samples, end: await media() });
    t.diagnostic(JSON.stringify(samples.map(({ index, sample }) => [index, sample.filter((r) => r.visible).length])));
    for (const { index, sample } of samples.slice(1)) {
      const row = sample[index];
      assert.ok(row.visible && row.natural && row.alt && row.caption && row.opacity > 0.9, JSON.stringify(row));
    }
    await fits(page);
    await page.setViewportSize({ width: options.touch ? 320 : 1060, height: 780 });
    await scroll(page, ".outro-band");
    await fits(page);
    assert.ok((await page.locator(".outro-band").boundingBox()).y < 780);
  });
}

scenario("reduced motion with delayed and missing moment", { ...phone, reduce: true, expectedError: /ERR_FAILED/ }, async (page) => {
  await page.route("**/media/documentation/*.webp", async (route) => {
    if (route.request().url().includes("motion-awarding")) return route.abort("failed");
    await new Promise((resolve) => setTimeout(resolve, 250));
    await route.continue();
  });
  await ready(page, "/");
  await scroll(page, "#moments", "start");
  await page.locator("#moments picture[data-error] span").waitFor();
  const last = page.locator("[data-moment]").last();
  await last.scrollIntoViewIfNeeded();
  await last.locator("img").evaluate((el) => el.decode());
  assert.equal(await page.locator("[data-moment] figcaption:visible").count(), 8);
  await scroll(page, ".outro-band");
  await fits(page);
});
