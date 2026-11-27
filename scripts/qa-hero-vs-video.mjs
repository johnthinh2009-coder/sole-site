/**
 * The hero next to the Lounge video:  node scripts/qa-hero-vs-video.mjs [baseUrl] [video.mp4]
 *
 * Writes qa/hero-vs-video.jpg: the video's hero frame (the 3rd frame of the top row of
 * _reference/v3/lounge/contact-1.jpg, taken at full resolution from the video when its path
 * is given, else cropped from the contact sheet) next to our hero at 1440×900 and 390×844,
 * all at rest (intro already seen). Serve the static export first: npx serve out -l 4320
 */
import { execFileSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:4320";
const video = process.argv[3];
const out = path.resolve("qa");
await mkdir(out, { recursive: true });

// the reference: the site inside the video frame at 2.0s (the contact sheet's 3rd frame)
let reference;
if (video) {
  const frame = path.join(out, "video-frame.png");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "2.0", "-i", video, "-frames:v", "1", frame]);
  reference = await sharp(frame).extract({ left: 46, top: 410, width: 568, height: 364 }).toBuffer();
} else {
  reference = await sharp(path.join("_reference", "v3", "lounge", "contact-1.jpg")).extract({ left: 742, top: 204, width: 286, height: 184 }).toBuffer();
}

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const shots = {};
for (const [w, h] of [
  [1440, 900],
  [390, 844],
]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: w < 768, hasTouch: w < 768 });
  await page.addInitScript(() => sessionStorage.setItem("sole.intro", "1"));
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  shots[w] = await page.screenshot();
  await page.close();
}
await browser.close();

const H = 720;
const ref = await sharp(reference).resize({ height: H }).toBuffer();
const desk = await sharp(shots[1440]).resize({ height: H }).toBuffer();
const phone = await sharp(shots[390]).resize({ height: H }).toBuffer();
const widths = await Promise.all([ref, desk, phone].map(async (b) => (await sharp(b).metadata()).width));
const gap = 24;
const label = (text, x) => ({ input: Buffer.from(`<svg width="600" height="40"><text x="0" y="28" font-family="Arial" font-size="22" fill="#f6f0e6">${text}</text></svg>`), left: x, top: H + 8 });
let x = 0;
const tiles = [];
const names = ["The Lounge video (hero frame)", "ŚOLE 1440 × 900", "ŚOLE 390 × 844"];
for (const [i, input] of [ref, desk, phone].entries()) {
  tiles.push({ input, left: x, top: 0 }, label(names[i], x));
  x += widths[i] + gap;
}
await sharp({ create: { width: x - gap, height: H + 48, channels: 3, background: "#1a0609" } })
  .composite(tiles)
  .jpeg({ quality: 86 })
  .toFile(path.join(out, "hero-vs-video.jpg"));
console.log("qa/hero-vs-video.jpg");
