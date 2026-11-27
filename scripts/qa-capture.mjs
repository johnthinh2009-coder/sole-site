/**
 * QA captures:  node scripts/qa-capture.mjs [baseUrl] [outDir]
 *
 * Into qa/<page>/:
 *   <page>-375.png / -768.png / -1440.png   full page, settled (reduced motion, intro already seen)
 *   key states                              menu search / drawer / cart, book filled / confirmed, society 3 stamps / ticket, login sealed …
 * Into qa/home/frames-intro/                 the intro at 0, 0.4, 0.8, 1.2 and 1.8s, plus a contact sheet
 * Into qa/society/frames-stamp/              the gold seal pressing in, plus a contact sheet
 * Into qa/home/hero-200.png                  the packaging at 200% zoom (is the lettering printed? any halos?)
 *
 * Serve the static export first:  npx serve out -l 4320
 */
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:4320";
const out = path.resolve(process.argv[3] ?? "qa");
const only = process.env.ONLY_PAGES === "1";
const pages = [
  ["home", "/"],
  ["menu", "/menu/"],
  ["book", "/book/"],
  ["book-function", "/book/?type=function"],
  ["book-catering", "/book/?type=catering"],
  ["society", "/society/"],
  ["about", "/about/"],
  ["visit", "/visit/"],
  ["login", "/login/"],
  ["signup", "/signup/"],
  ["account", "/account/"],
];
const sizes = [
  [375, 812],
  [768, 1024],
  [1440, 900],
];
const dir = async (...parts) => {
  const full = path.join(out, ...parts);
  await mkdir(full, { recursive: true });
  return full;
};

const browser = await chromium.launch();
const open = async (width, height, { reduced = false, route = "/", clock, intro = false, scale = 1, wait = "networkidle" } = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: reduced ? "reduce" : "no-preference" });
  if (!intro) await context.addInitScript(() => sessionStorage.setItem("sole.intro", "1"));
  const page = await context.newPage();
  if (clock) await page.clock.setFixedTime(clock);
  await page.goto(base + route, { waitUntil: wait });
  return page;
};
const loadImages = (page) =>
  page.evaluate(async () => {
    const images = [...document.images];
    images.forEach((img) => (img.loading = "eager"));
    await Promise.all(images.map((img) => (img.complete ? null : new Promise((done) => ((img.onload = done), (img.onerror = done))))));
    await Promise.all(images.map((img) => img.decode().catch(() => null)));
  });
const walk = (page) =>
  page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 100));
    }
    window.scrollTo(0, 0);
  });

/** A contact sheet of the frames in a folder. */
async function sheet(files, target, viewport) {
  const w = 360;
  const h = Math.round((w * viewport.height) / viewport.width);
  const cols = Math.min(5, files.length);
  const tiles = await Promise.all(files.map((file) => sharp(file).resize(w, h).png().toBuffer()));
  await sharp({ create: { width: cols * w, height: Math.ceil(files.length / cols) * h, channels: 3, background: "#ffffff" } })
    .composite(tiles.map((input, i) => ({ input, left: (i % cols) * w, top: Math.floor(i / cols) * h })))
    .png()
    .toFile(path.join(target, "contact-sheet.png"));
}
async function fresh(...parts) {
  const target = await dir(...parts);
  await rm(target, { recursive: true, force: true });
  await mkdir(target, { recursive: true });
  return target;
}

/** a signed-in demo session, for /account (the page asks to sign in otherwise) */
const SESSION = JSON.stringify({ name: "Ada Lovell", email: "ada@example.com", phone: "0412 345 678" });

/* ── every page at three widths, settled ── */
for (const [width, height] of sizes) {
  for (const [name, route] of pages) {
    const page = await open(width, height, { reduced: true, route });
    if (name === "account") {
      await page.evaluate((session) => localStorage.setItem("sole.session.v1", session), SESSION);
      await page.reload({ waitUntil: "networkidle" });
    }
    await walk(page);
    await loadImages(page);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(await dir(name), `${name}-${width}.png`), fullPage: true });
    await page.context().close();
  }
}

if (only) {
  await browser.close();
  console.log(`page captures → ${out}`);
  process.exit(0);
}

/* ── home: the intro at exactly 0, 0.4, 0.8, 1.2 and 1.8 seconds ──
   The intro is pure CSS, so each frame is taken with every animation paused and
   set to that time (the page's own 1.7s clean-up timer is held back meanwhile). */
for (const [width, height] of [
  [1440, 900],
  [375, 812],
]) {
  const target = await fresh("home", `frames-intro-${width}`);
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  await context.addInitScript(() => {
    const real = window.setTimeout;
    window.setTimeout = (fn, ms, ...rest) => (ms === 1700 ? 0 : real(fn, ms, ...rest));
  });
  const page = await context.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await loadImages(page);
  const files = [];
  for (const t of [0, 400, 800, 1200, 1800]) {
    await page.evaluate((time) => {
      for (const animation of document.getAnimations()) {
        animation.pause();
        animation.currentTime = time;
      }
    }, t);
    await page.waitForTimeout(120);
    const file = path.join(target, `intro-${String(t).padStart(4, "0")}ms.png`);
    await page.screenshot({ path: file });
    files.push(file);
  }
  await sheet(files, target, { width, height });
  await context.close();
}

/* ── home: the packaging at 200%, a hovered item, and the hero on a phone ── */
{
  const folder = await dir("home");
  let page = await open(1440, 900, { reduced: true, scale: 2 });
  await loadImages(page);
  await page.locator(".hero-stage").screenshot({ path: path.join(folder, "hero-200.png") });
  for (const key of ["coffee", "brunch", "deli", "bar"]) await page.locator(`[data-pack="${key}"]`).screenshot({ path: path.join(folder, `pack-${key}-200.png`) });
  await page.context().close();
  page = await open(1440, 900);
  await loadImages(page);
  await page.getByTestId("pack-deli").hover({ position: { x: 200, y: 60 } });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(folder, "hero-hover-deli-1440.png") });
  await page.context().close();
}

/* ── menu: search, the item drawer, the cart ── */
{
  const folder = await dir("menu");
  let page = await open(1440, 900, { route: "/menu/?q=focaccia", reduced: true });
  await page.locator('[data-testid="menu-explorer"][data-ready]').waitFor();
  await loadImages(page);
  await page.screenshot({ path: path.join(folder, "search-focaccia-1440.png") });
  await page.context().close();

  page = await open(1440, 900, { route: "/menu/?item=brunch--eggs-on-toast" });
  await page.getByTestId("item-sheet").waitFor();
  await loadImages(page);
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(folder, "item-drawer-1440.png") });
  await page.context().close();

  page = await open(1440, 900, { route: "/menu/?item=deli--cannoli" });
  await page.getByTestId("item-sheet").waitFor();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(folder, "item-drawer-no-photo-1440.png") });
  await page.context().close();

  page = await open(1440, 900, { route: "/menu/" });
  await page.locator('[data-testid="menu-explorer"][data-ready]').waitFor();
  for (const id of ["coffee--cappuccino", "deli--mortadella-focaccia", "bar--espresso-martini"]) await page.locator(`[data-add="${id}"]`).click();
  await page.getByTestId("cart-button").click();
  await loadImages(page);
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(folder, "cart-1440.png") });
  await page.context().close();

  page = await open(375, 812, { route: "/menu/" });
  await page.locator('[data-testid="menu-explorer"][data-ready]').waitFor();
  await page.locator('[data-add="coffee--espresso"]').click();
  await page.getByTestId("tab-deli").click();
  await page.waitForTimeout(900);
  await loadImages(page);
  await page.screenshot({ path: path.join(folder, "tabs-cart-bar-375.png") });
  await page.context().close();
}

/* ── book: filled, confirmed (the card turns and takes the seal), 12 guests ── */
{
  const folder = await dir("book");
  const now = new Date(2026, 10, 26, 10, 15);
  let page = await open(1440, 900, { route: "/book/", clock: now });
  await page.locator('[data-testid="booking-form"][data-ready]').waitFor();
  await page.getByTestId("booking-submit").click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(folder, "state-error-1440.png") });
  for (let i = 0; i < 2; i++) await page.getByTestId("guests-plus").click();
  await page.getByTestId("token-date").click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(folder, "state-day-picker-1440.png") });
  await page.locator('[data-day="2026-11-28"]').click();
  await page.locator('[data-slot="10:00"]').click();
  await page.getByTestId("token-name").fill("Ada Lovell");
  await page.getByLabel("Phone").fill("0412 345 678");
  await page.getByLabel(/Anything we should know/).fill("High chair, please");
  await loadImages(page);
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(folder, "state-filled-1440.png") });
  await page.getByTestId("booking-submit").click();
  await page.waitForTimeout(1700);
  await page.screenshot({ path: path.join(folder, "state-confirmed-1440.png") });
  await page.context().close();

  page = await open(1440, 900, { route: "/book/", clock: now });
  await page.locator('[data-testid="booking-form"][data-ready]').waitFor();
  for (let i = 0; i < 10; i++) await page.getByTestId("guests-plus").click();
  await loadImages(page);
  await page.waitForTimeout(1000);
  await page.getByTestId("table-scene").screenshot({ path: path.join(folder, "table-12-guests.png") });
  await page.context().close();

  page = await open(1440, 900, { route: "/book/?type=catering", clock: now, scale: 2, reduced: true });
  await page.locator('[data-testid="catering-form"][data-ready]').waitFor();
  for (let i = 0; i < 2; i++) await page.getByTestId("platter-plus-mixed").click();
  await loadImages(page);
  await page.waitForTimeout(400);
  await page.getByTestId("platter-scene").screenshot({ path: path.join(folder, "catering-board-200.png") });
  await page.context().close();

  page = await open(375, 812, { route: "/book/", clock: now });
  await page.locator('[data-testid="booking-form"][data-ready]').waitFor();
  await page.getByTestId("token-date").click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(folder, "state-day-sheet-375.png") });
  await page.context().close();
}

/* ── society: the seal pressing in, three stamps, the reward ticket ── */
{
  const folder = await dir("society");
  let page = await open(1440, 900, { route: "/society/" });
  await page.getByTestId("add-stamp").waitFor();
  const target = await fresh("society", "frames-stamp");
  await page.getByTestId("add-stamp").click();
  const files = [];
  for (let i = 0; i < 10; i++) {
    const file = path.join(target, `frame-${String(i).padStart(2, "0")}.png`);
    await page.locator(".soc-stage").screenshot({ path: file });
    files.push(file);
    await page.waitForTimeout(70);
  }
  const box = await page.locator(".soc-stage").boundingBox();
  await sheet(files, target, { width: Math.round(box.width), height: Math.round(box.height) });
  for (let i = 0; i < 2; i++) {
    await page.waitForTimeout(1000);
    await page.getByTestId("add-stamp").click();
  }
  await page.waitForTimeout(1300);
  await page.screenshot({ path: path.join(folder, "state-3-stamps-1440.png") });
  await page.getByTestId("load-seven").click();
  await page.getByTestId("add-stamp").click();
  await page.getByTestId("ticket").waitFor();
  await page.waitForTimeout(1300);
  await page.screenshot({ path: path.join(folder, "state-ticket-1440.png") });
  await page.context().close();

  page = await open(375, 812, { route: "/society/" });
  await page.getByTestId("load-seven").click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(folder, "state-7-stamps-375.png") });
  await page.context().close();
}

/* ── login: the card tilting and taking its seal ── */
{
  const folder = await dir("signup");
  const page = await open(1440, 900, { route: "/signup/" });
  await page.locator("[data-testid=signup-form][data-ready]").waitFor();
  await page.getByLabel("Your name").fill("Ada Lovell");
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(folder, "state-typing-1440.png") });
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByLabel("Password").fill("demo-pass-123");
  await page.getByTestId("signup-submit").click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(folder, "state-sealed-1440.png") });
  await page.context().close();
}

/* ── about: the arch opening to the counter ── */
{
  const target = await fresh("about", "frames-arch");
  const page = await open(1440, 900, { route: "/about/" });
  await page.waitForSelector('[data-testid="about-opening"][data-mode="scroll"]');
  await loadImages(page);
  await page.waitForTimeout(1600);
  const { top, distance } = await page.evaluate(() => {
    const section = document.querySelector(".about-open");
    return { top: section.getBoundingClientRect().top + scrollY, distance: section.offsetHeight - innerHeight };
  });
  const files = [];
  for (let i = 0; i < 5; i++) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), i === 0 ? 0 : top + (distance * i) / 4);
    await page.waitForTimeout(200);
    const file = path.join(target, `frame-${i}.png`);
    await page.screenshot({ path: file });
    files.push(file);
  }
  await sheet(files, target, { width: 1440, height: 900 });
  await page.context().close();
}

await browser.close();
console.log(`captures → ${out}`);
