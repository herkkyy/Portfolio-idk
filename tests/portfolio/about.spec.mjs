import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fits, focused, openSearch, out, phone, ready, save, scenario, scroll, shot } from "./browser.mjs";

const stack = [
  "Laravel 11 & 12", "PHP 8.2+", "MySQL", "DDL/DML, Joins, Triggers, Procedures",
  "Livewire 3 & Volt", "Midtrans PHP SDK (prototype)", "Tailwind CSS", "Vite", "Git Branching",
  "GitHub Collaboration", "Flutter (team MVP sync)", "Figma & PRD", "Remotion (React video)",
  "Claude Code (for Remotion)", "CapCut (campaign editing)", "Jira", "Slack",
];

for (const prefix of ["", "/id"]) {
  const lang = prefix ? "id" : "en";
  const path = prefix + "/about";
  const size = prefix ? phone : { width: 1512 };
  scenario("stack " + lang, { ...size, reduce: true }, async (page) => {
    await ready(page, path);
    await scroll(page, ".about-stack-section", "start");
    const key = "stack-" + lang + "-" + size.width;
    const section = page.locator(".about-stack-section");
    const result = await section.evaluate((el) => ({
      record: el.querySelector("a").pathname,
      titles: [...el.querySelectorAll("h2,h3")].map((e) => e.textContent),
      pills: [...el.querySelectorAll(".stack-pill")].map((pill) => ({
        name: pill.textContent, icon: pill.querySelector("svg")?.outerHTML,
        x: pill.offsetLeft, width: pill.offsetWidth, height: pill.offsetHeight,
      })),
    }));
    save(key, result);
    await section.screenshot({ path: join(out, key + ".png") });
    assert.equal(result.record, prefix + "/record");
    assert.equal(result.titles.length, 4);
    assert.deepEqual(result.pills.map((pill) => pill.name), stack);
    assert.ok(result.pills.every((pill) => pill.icon));
    if (process.env.QA_BASELINE) {
      const file = join(process.env.QA_BASELINE, key + ".json");
      assert.ok(existsSync(file), file);
      assert.deepEqual(result, JSON.parse(readFileSync(file, "utf8")));
    }
    await fits(page);
  });

  scenario("desk " + lang, size, async (page) => {
    await ready(page, path);
    const trigger = (name) => page.locator('[data-object="' + name + '"] [data-open-object]');
    const press = (target) => size.touch ? target.tap() : target.click();
    const exit = page.locator("[data-close-object]");
    const location = () => page.evaluate(() => [document.URL, history.length, window.scrollY]);
    assert.equal(await page.locator("[data-portrait-stage], .about-story").count(), 0);
    assert.doesNotMatch(await page.locator("body").innerText(), /color wave|particle portrait/i);
    await shot(page, "desk-" + lang);
    if (!size.touch) {
      const rect = await trigger("postcard").boundingBox();
      const x = rect.x + rect.width / 2;
      const y = rect.y + rect.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 60, y + 45, { steps: 12 });
      await page.mouse.up();
      assert.equal(await exit.count(), 0, "drag must not open an object");
    }
    for (const name of ["postcard", "activity", "vinyl"]) {
      await trigger(name).scrollIntoViewIfNeeded();
      const initial = await location();
      if (size.touch) await press(trigger(name));
      else await trigger(name).press(name === "activity" ? "Space" : "Enter");
      await exit.waitFor();
      await page.waitForTimeout(820);
      assert.deepEqual((await location()).slice(0, 2), initial.slice(0, 2));
      await shot(page, name + "-" + lang);
      if (name === "postcard") {
        const hrefs = await page.locator('[data-object="postcard"] a').evaluateAll((a) => a.map((e) => e.href));
        for (const dest of ["github.com", "linkedin.com", "instagram.com", "mailto:", ".pdf"]) {
          assert.ok(hrefs.some((href) => href.includes(dest)), dest);
        }
        for (const panel of ["letter", "experience", "awards"]) {
          const open = page.locator('[data-open-panel="' + panel + '"]');
          await press(open);
          const overlay = page.locator('[data-panel="' + panel + '"]');
          await overlay.waitFor();
          await page.keyboard.press("Tab");
          await page.waitForTimeout(450);
          await shot(page, panel + "-" + lang);
          assert.match(await overlay.innerText(), { letter: /Telkom/i, experience: /EISD/i, awards: /MotionHack/i }[panel]);
          assert.deepEqual((await location()).slice(0, 2), initial.slice(0, 2));
          if (panel === "letter") {
            await openSearch(page);
            await page.keyboard.press("Escape");
            await page.locator(".cmdk-dialog").waitFor({ state: "detached" });
            assert.ok(await overlay.isVisible());
          }
          if (size.touch) await press(page.locator("[data-close-panel]"));
          else await page.keyboard.press("Escape");
          await overlay.waitFor({ state: "detached" });
          await page.waitForTimeout(100);
          assert.ok(await focused(open), panel);
        }
      } else if (name === "activity") {
        const toggle = page.locator("[data-activity-toggle]");
        const before = await toggle.getAttribute("aria-pressed");
        assert.match(before, /^(true|false)$/);
        await press(toggle);
        assert.notEqual(await toggle.getAttribute("aria-pressed"), before);
        await press(toggle);
        assert.equal(await toggle.getAttribute("aria-pressed"), before);
      } else {
        const link = page.locator("[data-vinyl-reel]");
        const tracks = page.locator("[data-track] button");
        const first = await link.getAttribute("href");
        assert.match(first, /^https:\/\/www\.instagram\.com\/reel\//);
        await press(tracks.last());
        assert.notEqual(await link.getAttribute("href"), first);
        await press(tracks.first());
        assert.equal(await link.getAttribute("href"), first);
      }
      if (size.touch) await press(exit);
      else await page.keyboard.press("Escape");
      await trigger(name).waitFor();
      await page.waitForTimeout(800);
      assert.ok(await focused(trigger(name)), name);
      assert.deepEqual(await location(), initial);
      await fits(page);
    }
  });
}
