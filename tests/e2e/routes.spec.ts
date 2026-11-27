import { expect, test } from "@playwright/test";
import { skipIntro } from "./helpers";

const routes = ["/", "/menu/", "/book/", "/book/?type=function", "/book/?type=catering", "/society/", "/about/", "/visit/", "/login/", "/signup/", "/account/"];

for (const route of routes) {
  test(`${route} loads with no console errors, failed requests or sideways scroll`, async ({ page }) => {
    await skipIntro(page);
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(`console: ${message.text()}`);
    });
    page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
    page.on("response", (response) => {
      if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
    });
    page.on("requestfailed", (request) => {
      // a navigation away cancels in-flight prefetches; that is not a failure
      if (request.failure()?.errorText !== "net::ERR_ABORTED") problems.push(`failed: ${request.url()}`);
    });

    for (const width of [1440, 768, 375]) {
      await page.setViewportSize({ width, height: width === 375 ? 812 : 900 });
      await page.goto(route, { waitUntil: "networkidle" });
      await expect(page.locator("h1")).toHaveCount(1);
      // walk the page so lazy images are requested too
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 60));
        }
      });
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
    }
    expect(problems).toEqual([]);
  });
}

test("phones: the wordmark is on the left; sign in, cart and menu sit together on the right, each 44px", async ({ page }) => {
  await skipIntro(page);
  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of routes) {
    await page.goto(route);
    const logo = (await page.locator(".site-logo").first().boundingBox())!;
    const signin = (await page.getByTestId("account-signin").first().boundingBox())!;
    const cart = (await page.getByTestId("cart-button").first().boundingBox())!;
    const menu = (await page.getByTestId("menu-button").first().boundingBox())!;
    expect(logo.x, route).toBeLessThan(60);
    for (const box of [signin, cart, menu]) {
      expect(Math.round(box.width), route).toBeGreaterThanOrEqual(44);
      expect(Math.round(box.height), route).toBeGreaterThanOrEqual(44);
      expect(box.x, route).toBeGreaterThan(375 / 2);
    }
    expect(Math.abs(cart.y - menu.y), route).toBeLessThan(1);
    expect(menu.x + menu.width, route).toBeLessThanOrEqual(375);
  }
});

test("phones: every button and link that can be tapped is at least 44px tall or wide enough to hit", async ({ page }) => {
  await skipIntro(page);
  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of ["/", "/menu/", "/book/", "/society/", "/visit/", "/login/"]) {
    await page.goto(route, { waitUntil: "networkidle" });
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main button, main a.btn, header button, header a, .cart-fab, footer nav a")]
        .filter((el) => el.offsetParent !== null && !el.closest('[aria-hidden="true"]') && el.tabIndex !== -1)
        .map((el) => ({ el, box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.width > 0 && Math.max(box.height, 0) < 43.5 && box.height < 43.5 && !(box.width >= 44 && box.height >= 30))
        .map(({ el, box }) => `${el.tagName}.${el.className} ${Math.round(box.width)}x${Math.round(box.height)} "${(el.textContent ?? "").trim().slice(0, 30)}"`),
    );
    expect(small, route).toEqual([]);
  }
});

test("the header never covers content: it scrolls away with the page", async ({ page }) => {
  await page.goto("/menu/");
  const header = page.locator(".site-header");
  expect(["static", "relative"]).toContain(await header.evaluate((el) => getComputedStyle(el).position));
  await page.evaluate(() => window.scrollTo(0, 1400));
  await expect(header).not.toBeInViewport();
});

test("a demo with placeholders: noindex, no structured data, a robots.txt that disallows everything", async ({ page, request }) => {
  await skipIntro(page);
  await page.goto("/");
  await expect(page).toHaveTitle("ŚOLE Coffee House & Bar · St Clair");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /og\.jpg/);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/User-Agent: \*/i);
  expect(robots).toMatch(/Disallow: \/\s*$/m);
  // the footer says so, in small grey text, on every page
  await expect(page.getByTestId("footer-demo-note")).toHaveText("Demo website — menu, prices, hours and contact details are placeholders.");
});

test("the announcement bar links to the real Instagram; the footer carries the family line and Functions & Catering", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/about/");
  const bar = page.getByTestId("announcement");
  await expect(bar).toContainText("Grand opening soon — follow @sole.coffee.house.bar for the date.");
  await expect(bar.getByRole("link")).toHaveAttribute("href", "https://www.instagram.com/sole.coffee.house.bar/");
  const footer = page.getByTestId("footer");
  await expect(footer).toContainText("Our family of cafés: Lumi Lane · Lightsview — Le Bon · Dernancourt");
  await expect(footer).toContainText("COFFEE HOUSE & BAR");
  await expect(page.getByTestId("footer-functions")).toHaveAttribute("href", "/book/?type=function");
  await expect(page.getByTestId("footer-functions")).toHaveText("Functions & Catering");
  // the family line is text only: no links to the sister venues
  await expect(footer.locator(".footer-family a")).toHaveCount(0);
  // the wordmark is the focal point: about 420px wide on desktop, 260px on phones
  expect(Math.round((await page.getByTestId("footer-wordmark").boundingBox())!.width)).toBe(420);
  await page.setViewportSize({ width: 375, height: 812 });
  expect(Math.round((await page.getByTestId("footer-wordmark").boundingBox())!.width)).toBe(260);
});
