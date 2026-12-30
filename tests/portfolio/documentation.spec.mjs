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
      assert.equal(await page.locator(".sticky-foot, [data-sheet-edge]").count(), 0);
      assert.equal(await page.locator(".dossier-pager a").count(), 2);
      for (const chapter of await page.locator(".dossier-chapter").all()) {
        assert.ok(await chapter.locator(".dossier-chapter__body").count() >= 2);
        assert.equal(await chapter.locator("a[href$='.pdf']").count(), 0);
        for (const link of await chapter.locator("a[href^='/']").all()) {
          assert.equal((await link.getAttribute("href")).startsWith("/id/"), lang === "id");
        }
      }
      if (slug === "cci") {
        assert.equal(await page.locator(`a[href="https://github.com/zoeeyy21/CMS-PelitaBahagia"]`).count(), 2);
      }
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
          const preview = await photo.boundingBox();
          assert.ok(Math.abs(preview.width / preview.height - 16 / 9) < 0.01, id);
          assert.ok(Math.abs(preview.width - (await photos.first().boundingBox()).width) < 1, id);
          await photo.evaluate((el) => el.scrollIntoView({ block: "center" }));
          await shot(page, "preview-" + id + "-" + lang);
          const y = await page.evaluate(() => scrollY);
          if (options.touch) await photo.tap();
          else await photo.press("Enter");
          const viewer = page.locator('[data-photo-viewer="' + id + '"]');
          await viewer.waitFor();
          const img = viewer.locator("img");
          await img.evaluate((img) => img.decode());
          assert.equal(await img.getAttribute("alt"), alt);
          assert.ok(await img.evaluate((el) => Math.abs(el.width / el.height - el.naturalWidth / el.naturalHeight) < 0.015));
          if (id === await photos.first().getAttribute("data-dossier-photo")) {
            await shot(page, "documentation-" + slug + "-" + lang);
            if (counts[slug] > 1) {
              await page.keyboard.press("ArrowRight");
              const next = await photos.nth(1).getAttribute("data-dossier-photo");
              await page.locator('[data-photo-viewer="' + next + '"]').waitFor();
              await page.locator("[data-photo-viewer] button").first().click();
              await viewer.waitFor();
            }
          }
          await page.keyboard.press("Escape");
          await viewer.waitFor({ state: "detached" });
          await waitFocus(page, '[data-dossier-photo="' + id + '"]');
          assert.equal(current(page), path);
          assert.equal(await page.evaluate(() => scrollY), y);
        }
      } else if (slug === "produktifkuy") {
        assert.equal(await page.locator("#sec-links a, .dossier-credits__list").count(), 0);
        assert.equal(await page.locator("#sec-links h2").textContent(), lang === "id" ? "Perangkat kerja" : "Tools");
        assert.match(await page.locator("#sec-links").innerText(), /Jira|Slack/i);
      } else {
        assert.ok(await page.locator("#sec-evidence a, #sec-links a").count());
      }
      await page.keyboard.press("End");
      await page.waitForFunction(() => document.querySelector(".dossier-mobile-toc__pct")?.textContent === "100%");
      await page.mouse.wheel(0, 600);
      const last = page.locator(".dossier-rail .dossier-toc__link").last();
      assert.equal(await last.getAttribute("aria-current"), "location");
      assert.equal(await page.locator(".dossier-rail .dossier-toc-ring__bar").getAttribute("stroke-dashoffset"), "0");
      const pager = await page.locator(".dossier-pager").boundingBox();
      assert.ok(pager.y > 0 && pager.y + pager.height <= options.height + 1);
      await page.locator(".dossier-close-square:visible").click();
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
