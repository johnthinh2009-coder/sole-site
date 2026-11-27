/**
 * The cup still:  node scripts/render-cup.mjs [base-url]
 *
 * Opens the site at /?cup=still (the hero renders the three.js cup at rest on
 * a transparent canvas, components/home/HeroMotion.tsx) and captures it to
 * content/renders/cup-still.png. `npm run images` turns that into the AVIF/WebP
 * still used on phones, with reduced motion, and as the first paint everywhere.
 * Default base: the dev server (npm run dev).
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.argv[2] ?? "http://localhost:3220";
const out = path.join(root, "content", "renders", "cup-still.png");

await mkdir(path.dirname(out), { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1000, height: 1100 }, deviceScaleFactor: 1.4 });
page.on("console", (message) => message.type() === "error" && console.error(message.text()));
await page.goto(`${base}/?cup=still`, { waitUntil: "load" });
const canvas = page.locator("#cup-still-canvas[data-ready]");
await canvas.waitFor({ timeout: 60_000 });
await page.waitForTimeout(300);
await canvas.screenshot({ path: out, omitBackground: true });
await browser.close();
console.log(`cup still → ${path.relative(root, out)}`);
