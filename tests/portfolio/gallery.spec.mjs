import assert from "node:assert/strict";
import { fits, phone, ready, save, scenario, scroll, shot } from "./browser.mjs";

function overlaps(a, b) {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

async function scrubMoments(page, time) {
  await page.locator("#moments").evaluate((section, time) => {
    const travel = section.offsetHeight - innerHeight;
    window.scrollTo(0, section.getBoundingClientRect().top + scrollY + travel * time / 9.12);
  }, time);
  await page.waitForTimeout(160);
}

for (const [lang, options] of [["en", {}], ["id", phone]]) {
  scenario("eight moments forward and reverse " + lang, options, async (page, t) => {
    await ready(page, lang === "id" ? "/id" : "/");
    const frames = page.locator("[data-moment]");
    assert.equal(await frames.count(), 8);
    assert.ok(await frames.locator("canvas").evaluateAll((sheets) => sheets.every((c) => c.width === 1)));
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
    for (const index of [-1, 0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0, 7]) {
      await scrubMoments(page, index < 0 ? 0 : index + 1.12);
      const sample = await frames.evaluateAll((els) => els.map((el) => {
        const img = el.querySelector("img");
        const caption = el.querySelector("figcaption");
        const rect = img.getBoundingClientRect();
        return {
          id: el.dataset.moment, visible: el.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
          x: rect.x, y: rect.y, width: rect.width, height: rect.height, alt: img.alt, natural: img.naturalWidth,
          label: caption.getBoundingClientRect().toJSON(),
          caption: caption.innerText, opacity: Number(getComputedStyle(caption).opacity),
          printed: Number(getComputedStyle(el.querySelector("canvas")).opacity),
          filter: getComputedStyle(img).filter,
        };
      }));
      samples.push({ index, sample });
      if (index === -1) {
        const title = await page.locator("#moments-title").boundingBox();
        assert.ok(title && sample.filter((row) => row.visible).every((row) => !overlaps(title, row)));
        await page.waitForFunction(() => document.querySelector("#moments canvas").width > 1);
        assert.equal(sample[0].printed, 1);
        const mask = () => frames.first().locator("canvas").evaluate((c) => parseFloat(getComputedStyle(c).maskPosition));
        await scrubMoments(page, 0.55);
        const forward = await mask();
        assert.ok(forward > 30 && forward < 70);
        await shot(page, "moments-print-" + lang);
        await scrubMoments(page, 1.12);
        assert.equal(await mask(), 0);
        await scrubMoments(page, 0.55);
        assert.ok(Math.abs(await mask() - forward) < 1);
        await scrubMoments(page, 0);
      }
      if ([-1, 0, 3, 7].includes(index)) await shot(page, "moments-" + lang + "-" + index);
    }
    save("moments-" + lang, { initial, passing, hover, samples, end: await media() });
    t.diagnostic(JSON.stringify(samples.map(({ index, sample }) => [index, sample.filter((r) => r.visible).length])));
    for (const { index, sample } of samples.slice(1)) {
      const row = sample[index];
      assert.ok(row.visible && row.natural && row.alt && row.caption && row.opacity > 0.9, JSON.stringify(row));
      assert.equal(row.printed, 0);
      assert.equal(row.filter, "none");
      assert.ok(row.label.bottom < page.viewportSize().height);
      const next = sample[index + 1];
      if (next) {
        assert.ok(next.visible && !overlaps(row, next) && !overlaps(row.label, next), row.id);
      }
    }
    await page.locator("#moments").evaluate((section) => section.scrollIntoView({ block: "end" }));
    await page.waitForTimeout(200);
    const final = frames.last();
    assert.ok(await final.evaluate((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true })));
    assert.equal(await final.locator("figcaption").evaluate((el) => getComputedStyle(el).opacity), "1");
    await shot(page, "moments-end-" + lang);
    if (!options.touch) {
      const angle = () => page.locator("#moments [data-camera]").evaluate(
        (camera) => new DOMMatrix(getComputedStyle(camera).transform).m13,
      );
      await page.mouse.move(240, 400);
      await page.waitForTimeout(350);
      const before = await angle();
      await page.mouse.move(1220, 400);
      await page.waitForTimeout(350);
      assert.ok(before * await angle() < 0, "pointer rotates the camera in both directions");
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
  assert.equal(await page.locator("[data-moment] canvas:visible").count(), 0);
  await scroll(page, ".outro-band");
  await fits(page);
});
