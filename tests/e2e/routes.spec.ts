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

test("phones: the mark on the left, the cart and a Menu button on the right; the sheet is burgundy, full screen, with big condensed links", async ({ page }) => {
  await skipIntro(page);
  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of routes) {
    await page.goto(route);
    const logo = (await page.getByTestId("nav-logo").boundingBox())!;
    const cart = (await page.getByTestId("cart-button").first().boundingBox())!;
    const menu = (await page.getByTestId("menu-button").boundingBox())!;
    expect(logo.x, route).toBeLessThan(60);
    await expect(page.getByTestId("menu-button"), route).toHaveText("Menu");
    for (const box of [cart, menu]) {
      expect(Math.round(box.height), route).toBeGreaterThanOrEqual(44);
      expect(box.x, route).toBeGreaterThan(375 / 2);
    }
    expect(menu.x + menu.width, route).toBeLessThanOrEqual(375);
  }
  await page.goto("/visit/");
  await page.getByTestId("menu-button").click();
  const sheet = page.getByTestId("nav-sheet");
  await expect(sheet).toBeVisible();
  expect(await sheet.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(91, 18, 32)");
  const box = (await sheet.boundingBox())!;
  expect([Math.round(box.width), Math.round(box.height)]).toEqual([375, 812]);
  const links = sheet.locator(".sheet-link");
  await expect(links).toHaveText(["Home", "Menu", "Book", "Society", "About", "Visit"]);
  expect(await links.first().evaluate((el) => [getComputedStyle(el).fontFamily, parseFloat(getComputedStyle(el).fontSize) >= 40])).toEqual([expect.stringMatching(/oswald/i), true]);
  await expect(sheet.locator(".sheet-link[aria-current=page]")).toHaveText("Visit");
  await expect(sheet.locator(".sheet-small").first()).toHaveText("Sign in");
  await sheet.getByRole("link", { name: "Book", exact: true }).click();
  await expect(page).toHaveURL(/\/book\/$/);
  await expect(sheet).toHaveCount(0);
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

test("desktop: a thin nav with no bar at the top, cream once scrolled (dark on the dark stage); it hides on the way down and returns on the way up", async ({ page }) => {
  await page.goto("/menu/");
  const nav = page.getByTestId("site-nav");
  expect(await nav.evaluate((el) => getComputedStyle(el).position)).toBe("fixed");
  await expect(page.locator(".nav-links .nav-link")).toHaveText(["Home", "Menu", "Book", "Society", "About", "Visit"]);
  await expect(page.locator(".nav-link[aria-current=page]")).toHaveText("Menu");
  const bar = (await nav.boundingBox())!;
  expect(bar.height).toBeLessThanOrEqual(72);
  expect(await nav.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  expect((await page.getByTestId("nav-logo").boundingBox())!.x).toBeLessThan(100);
  // the page starts below the bar: nothing under it
  expect((await page.locator("h1").boundingBox())!.y).toBeGreaterThan(bar.height);
  await page.mouse.wheel(0, 1600);
  await expect(nav).toHaveAttribute("data-hidden", "true");
  await page.mouse.wheel(0, -300);
  await expect(nav).not.toHaveAttribute("data-hidden");
  await expect(nav).toHaveAttribute("data-solid", "true");
  // the menu is on the dark stage: a dark bar, light type
  await expect.poll(() => nav.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(26, 6, 9, 0.94)");
  expect(await page.locator(".nav-link[aria-current=page]").evaluate((el) => getComputedStyle(el).color)).toBe("rgb(246, 240, 230)");
  // on a cream page the bar is cream
  await page.goto("/about/");
  await page.mouse.wheel(0, 600);
  await expect(nav).toHaveAttribute("data-solid", "true");
  await expect.poll(() => nav.evaluate((el) => getComputedStyle(el).backgroundColor)).toMatch(/^rgba?\(243, 233, 221/);
});

test("the footer is a bar counter edge to edge: lamps, four boards and the crew on a marble-and-walnut counter, the giant ŚOLE on the floor; it comes in once; the sign cup goes back to the top", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/about/");
  const footer = page.getByTestId("footer");
  // no receipt any more
  await expect(page.locator(".rc, .rc-wrap, [data-testid=receipt]")).toHaveCount(0);
  // full width, no card in the middle
  const box = (await footer.boundingBox())!;
  expect(Math.round(box.width)).toBe(1440);
  await expect(footer.locator(".bar-lamp")).toHaveCount(3);
  expect(await footer.locator(".bar-lamp").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("bar-sway");
  await expect(footer).toHaveAttribute("data-enter", "wait");
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).toHaveAttribute("data-enter", "go");
  await expect(footer.locator(".bar-counter")).toHaveCSS("animation-name", "bar-wipe");
  // the boards: Visit (open or closed in Adelaide), Explore, Follow, Family
  await expect(footer.locator(".bar-h")).toHaveText(["Visit", "Explore", "Follow", "Family"]);
  await expect(page.getByTestId("footer-status")).toHaveText(/^(● Open now · until \d{1,2}:\d{2}[ap]m|○ Closed now · opens \d{1,2}:\d{2}[ap]m( \w+)?)$/);
  await expect(page.getByTestId("footer-visit")).toContainText("St Clair, Adelaide");
  await expect(page.getByTestId("footer-visit").locator("[data-demo]").first()).toHaveAttribute("aria-describedby", "demo-note");
  await expect(footer.locator(".bar-board--explore a")).toHaveText(["Menu", "Book a table", "The ŚOLE Society", "Functions & Catering", "About"]);
  for (const href of await footer.locator(".bar-board--explore a").evaluateAll((els) => els.map((el) => el.getAttribute("href")))) {
    expect(href).toMatch(/^\/(menu|book|society|about|visit)\//);
  }
  await expect(page.getByTestId("footer-functions")).toHaveAttribute("href", "/book/?type=function");
  await expect(footer.getByRole("link", { name: /sole\.coffee\.house\.bar/ })).toHaveAttribute("href", "https://www.instagram.com/sole.coffee.house.bar/");
  await expect(footer.locator(".bar-family li")).toHaveText(["Lumi Lane", "Le Bon"]);
  // the board text is the normal sans, cream on charcoal, readable
  const link = footer.locator(".bar-board--explore a").first();
  expect(await link.evaluate((el) => [getComputedStyle(el).fontFamily, getComputedStyle(el).fontSize])).toEqual([expect.not.stringMatching(/mono/i), "16px"]);
  // a link hovered: a chalk underline draws in, and the cup beside the board turns to it
  await link.hover();
  await expect.poll(() => link.evaluate((el) => new DOMMatrix(getComputedStyle(el, "::after").transform).a)).toBeGreaterThan(0.95);
  await expect.poll(() => footer.locator('.bar-cup[data-near="explore"] .bar-cup-fig').evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
  // the crew on the counter, some sitting with their legs over the front
  expect(await footer.locator(".bar-cup").count()).toBeGreaterThanOrEqual(6);
  expect(await footer.locator(".bar-cup--sit").count()).toBeGreaterThanOrEqual(2);
  // the counter: marble top, walnut front, brass rail
  await expect(footer.locator(".bar-marble, .bar-front, .bar-rail")).toHaveCount(3);
  // the giant wordmark spans the width, cut at the bottom
  const word = await footer.locator(".bar-word").evaluate((el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    const b = r.getBoundingClientRect();
    return [b.left, b.right, b.bottom, el.parentElement!.getBoundingClientRect().bottom];
  });
  expect(word[0]).toBeLessThan(10);
  expect(word[1]).toBeGreaterThan(1430);
  expect(word[2]).toBeGreaterThan(word[3]);
  await expect(page.getByTestId("footer-demo-note")).toHaveText("Demo: prices & details are placeholders");
  await expect(footer).toContainText("ŚOLE Coffee House & Bar");
  // the sign cup: back to the top, with a hop
  await page.getByTestId("back-to-top").click();
  await expect(page.getByTestId("back-to-top")).toHaveAttribute("data-hop", "true");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("the footer on phones: the boards in a 2×2 grid above the counter, three cups and the sign cup, nothing wider than the screen", async ({ page }) => {
  await skipIntro(page);
  for (const w of [390, 360]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto("/visit/");
    const footer = page.getByTestId("footer");
    await footer.scrollIntoViewIfNeeded();
    // once the boards have popped up onto the counter
    await expect(footer).toHaveAttribute("data-enter", "go");
    await expect.poll(() => footer.locator(".bar-board--family").evaluate((el) => getComputedStyle(el).transform)).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
    const visit = (await footer.locator(".bar-board--visit").boundingBox())!;
    const explore = (await footer.locator(".bar-board--explore").boundingBox())!;
    const follow = (await footer.locator(".bar-board--follow").boundingBox())!;
    expect(visit.width).toBeGreaterThan(w * 0.85);
    expect(explore.y).toBeGreaterThan(visit.y + visit.height - 1);
    expect(Math.abs(explore.y - follow.y)).toBeLessThan(2);
    const shown = await footer.locator(".bar-cup").evaluateAll((els) => els.filter((el) => getComputedStyle(el).display !== "none").length);
    expect(shown).toBe(4);
    const counter = (await footer.locator(".bar-counter").boundingBox())!;
    expect(counter.y).toBeGreaterThan(visit.y + visit.height);
  }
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
  await expect(page.getByTestId("footer-demo-note")).toHaveText("Demo: prices & details are placeholders");
});
