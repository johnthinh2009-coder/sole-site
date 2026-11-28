/**
 * The home stage next to the Lounge clip:  node scripts/qa-clip-compare.mjs <baseUrl> <clip.mp4>
 *
 * Writes qa/clip-compare.jpg (or the name in COMPARE_OUT, e.g. clip-compare-2.jpg): the clip's site frames at 1.3s (intro), 3.0s (hero) and 5.6s
 * (section 2) in the top row, ours at 1440×900 (the intro at the same beat, the hero at rest,
 * Secret Sauce) underneath. Needs ffmpeg on the PATH. Serve the static export first.
 */
import { execFileSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const [base = "http://localhost:4320", video] = process.argv.slice(2);
if (!video) throw new Error("usage: node scripts/qa-clip-compare.mjs <baseUrl> <clip.mp4>");
const out = path.resolve("qa");
await mkdir(out, { recursive: true });

const W = 640;
const H = 400;
const clip = [];
for (const t of ["1.3", "3.0", "5.6"]) {
  const frame = path.join(out, `clip-${t}.png`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", t, "-i", video, "-frames:v", "1", "-vf", "crop=568:364:46:410", frame]);
  clip.push(await sharp(frame).resize(W, H, { fit: "cover" }).toBuffer());
}

const browser = await chromium.launch();
const ours = [];
// the intro at the clip's 1.3s beat
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto(base + "/", { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    for (const a of document.getAnimations()) {
      if (!(a.timeline instanceof DocumentTimeline)) continue;
      a.pause();
      a.currentTime = 1260;
    }
  });
  await page.waitForTimeout(300);
  ours.push(await sharp(await page.screenshot()).resize(W, H).toBuffer());
  await page.close();
}
// the hero at rest, then Secret Sauce
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => sessionStorage.setItem("sole.intro", "1"));
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  ours.push(await sharp(await page.screenshot()).resize(W, H).toBuffer());
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.05));
  // the stage follows the scroll with a lerp: let it settle
  await page.waitForTimeout(1800);
  ours.push(await sharp(await page.screenshot()).resize(W, H).toBuffer());
  await page.close();
}
await browser.close();

const gap = 12;
await sharp({ create: { width: W * 3 + gap * 2, height: H * 2 + gap, channels: 3, background: "#1a0609" } })
  .composite([...clip.map((input, i) => ({ input, left: i * (W + gap), top: 0 })), ...ours.map((input, i) => ({ input, left: i * (W + gap), top: H + gap }))])
  .jpeg({ quality: 86 })
  .toFile(path.join(out, process.env.COMPARE_OUT ?? "clip-compare.jpg"));
console.log(`qa/${process.env.COMPARE_OUT ?? "clip-compare.jpg"}`);
