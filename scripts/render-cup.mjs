/**
 * The cup still:  node scripts/render-cup.mjs [base-url]
 *
 * Opens the site at /?cup=still&layout=… (the hero renders the three.js cup
 * cluster at rest on a transparent canvas, components/home/HeroMotion.tsx) and
 * captures the desktop (16:9) and phone (4:5) frames to content/renders/
 * cluster-*.png. `npm run images` turns them into the AVIF/WebP stills used on
 * phones, with reduced motion, and as the first paint everywhere.
 * Default base: the dev server (npm run dev).
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.argv[2] ?? "http://localhost:3220";
const outDir = path.join(root, "content", "renders");

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
// the desktop frame (16:9) and the phone frame (4:5), rendered at 1.5×
for (const [layout, viewport] of [
  ["desktop", { width: 1700, height: 1000 }],
  ["phone", { width: 900, height: 1100 }],
]) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1.5 });
  page.on("console", (message) => message.type() === "error" && console.error(message.text()));
  await page.goto(`${base}/?cup=still&layout=${layout}`, { waitUntil: "load" });
  const canvas = page.locator("#cup-still-canvas[data-ready]");
  await canvas.waitFor({ timeout: 120_000 });
  await page.waitForTimeout(300);
  const out = path.join(outDir, `cluster-${layout}.png`);
  await canvas.screenshot({ path: out, omitBackground: true });
  console.log(`cup cluster (${layout}) → ${path.relative(root, out)}`);
  await page.close();
}
await browser.close();
