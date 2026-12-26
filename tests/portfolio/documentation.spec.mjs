import assert from "node:assert/strict";
import { current, fits, phone, ready, routes, scenario, shot, waitFocus } from "./browser.mjs";

const counts = {
  motionlab: 7, "eisd-practicum": 3, "eisd-hrd": 1, "daspro-sql": 2, cci: 0, sre: 3, produktifkuy: 0,
};
const paper = "[data-dossier-paper]";

for (const [lang, options] of [["en", { width: 1440, height: 774 }], ["id", phone]]) {
  const shelf = lang === "id" ? "/id/record" : "/record";
  for (const slug of routes) {
    const path = shelf + "/" + slug;
    const selected = '[data-book-slug="' + slug + '"].is-center';
    scenario("Documentation, return and history " + lang + " " + slug, { ...options, reduce: true }, async (page) => {
      await ready(page, path);
      await fits(page);
      assert.equal(await page.locator(paper).count(), 1);
      assert.equal(await page.locator("[data-frozen-rack][inert]").count(), 1);
      const photos = page.locator("[data-dossier-photo]");
      const toc = page.locator(".dossier-toc__link").filter({ hasText: /Documentation|Dokumentasi/ });
      assert.equal(await photos.count(), counts[slug]);
      assert.equal(await page.locator("#sec-artifacts").count(), Number(Boolean(counts[slug])));
      assert.equal(await toc.count(), Number(Boolean(counts[slug])));
      if (counts[slug]) {
        for (const photo of await photos.all()) {
          const id = await photo.getAttribute("data-dossier-photo");
          assert.equal(id.split("-")[0], slug === "motionlab" ? "motion" : slug.split("-")[0]);
          const alt = await photo.locator("img").getAttribute("alt");
          assert.ok(alt && (await photo.getAttribute("aria-label")));
          await photo.scrollIntoViewIfNeeded();
          await photo.locator("img").evaluate((img) => img.decode());
          const y = await page.evaluate(() => scrollY);
          if (options.touch) await photo.tap();
          else await photo.press("Enter");
          const viewer = page.locator('[data-photo-viewer="' + id + '"]');
          await viewer.waitFor();
          const img = viewer.locator("img");
          await img.evaluate((img) => img.decode());
          assert.equal(await img.getAttribute("alt"), alt);
          if (id === await photos.first().getAttribute("data-dossier-photo")) {
            await shot(page, "documentation-" + slug + "-" + lang);
          }
          await page.keyboard.press("Escape");
          await viewer.waitFor({ state: "detached" });
          await waitFocus(page, '[data-dossier-photo="' + id + '"]');
          assert.equal(current(page), path);
          assert.equal(await page.evaluate(() => scrollY), y);
        }
      } else {
        assert.ok(await page.locator("#sec-evidence a, #sec-links a").count());
      }
      await page.keyboard.press("Escape");
      await waitFocus(page, selected);
      assert.equal(current(page), shelf);
      assert.equal(await page.locator(".sticky-foot").count(), 0);
      const book = page.locator(selected);
      if (options.touch) await book.tap();
      else await book.press("Enter");
      await page.locator(paper).waitFor();
      assert.equal(current(page), path);
      if (options.touch) await page.locator(".dossier-mobile-toc__btn").tap();
      await page.locator(".dossier-toc__link:visible").nth(2).click();
      await page.waitForFunction(() => scrollY > 30);
      await page.goBack();
      await waitFocus(page, selected);
      assert.equal(current(page), shelf);
      await page.goForward();
      await page.locator(paper).waitFor();
      assert.equal(current(page), path);
      await page.keyboard.press("Escape");
      await waitFocus(page, selected);
      assert.equal(current(page), shelf);
    });
  }
}
