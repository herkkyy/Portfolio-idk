import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { out, ready, scenario } from "./browser.mjs";

// Keep capture outside frame-time tests. Preserve each screencast timestamp, including stalls.
async function record(page, name, action) {
  const dir = mkdtempSync(join(out, "capture-"));
  const client = await page.context().newCDPSession(page);
  const times = [];
  client.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    client.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    writeFileSync(join(dir, times.length + ".jpg"), Buffer.from(data, "base64"));
    times.push(metadata.timestamp);
  });
  try {
    await client.send("Page.startScreencast", { format: "jpeg", quality: 91 });
    await action();
    await client.send("Page.stopScreencast");
    const manifest = times.map((at, i) =>
      "file " + i + ".jpg\noption framerate 60\nduration " + (times[i + 1] ? times[i + 1] - at : 0.1)
    );
    writeFileSync(join(dir, "list.txt"), manifest.join("\n"));
    execFileSync("ffmpeg", [
      "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(dir, "list.txt"),
      "-vf", "fps=60,pad=ceil(iw/2)*2:ceil(ih/2)*2", "-pix_fmt", "yuv420p", "-c:v", "libx264",
      "-preset", "veryfast", "-crf", "16", "-movflags", "+faststart", join(out, name + ".mp4"),
    ]);
  } finally {
    await client.detach();
    rmSync(dir, { recursive: true, force: true });
  }
}

scenario("opening film", { fullBoot: true }, async (page) => {
  await record(page, "home", async () => {
    await ready(page, "/");
    await page.waitForFunction(() => document.querySelector(".hero-section").dataset.building === "false");
    await page.waitForTimeout(1400);
    await page.locator(".build-box").hover();
    const box = await page.locator(".build-box").boundingBox();
    await page.mouse.move(box.x + box.width, box.y + box.height, { steps: 15 });
    await page.mouse.down();
    await page.mouse.move(box.x + 0.8 * box.width, box.y + box.height - 50, { steps: 25 });
    await page.mouse.up();
    await page.waitForTimeout(1200);
    await page.mouse.wheel(0, 480);
    await page.waitForTimeout(850);
  });
});

scenario("return from article film", {}, async (page) => {
  await ready(page, "/record");
  await record(page, "record", async () => {
    await page.waitForTimeout(450);
    await page.mouse.move(750, 600);
    await page.mouse.wheel(0, 238);
    const book = page.locator('[data-book-slug="eisd-practicum"].is-center');
    await book.waitFor();
    await page.waitForTimeout(1000);
    await book.click();
    await page.locator("[data-dossier-paper]").waitFor();
    await page.waitForTimeout(1400);
    await page.mouse.move(200, 120);
    await page.locator(".dossier-rail .dossier-toc__link").nth(2).click();
    await page.waitForTimeout(1550);
    await page.locator("[data-dossier-close]").click();
    await book.waitFor();
    await page.waitForTimeout(1350);
  });
});

scenario("Hobby film", {}, async (page) => {
  await ready(page, "/about");
  await record(page, "hobby", async () => {
    await page.waitForTimeout(550);
    await page.locator("#hobby-trigger").click();
    await page.waitForTimeout(950);
    for (const i of [0, 3, 6]) {
      await page.locator('[data-hobby-photo="' + i + '"]').hover();
      await page.waitForTimeout(550);
    }
    await page.locator('[data-hobby-photo="6"]').click();
    await page.waitForTimeout(950);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(680);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(1000);
  });
});
