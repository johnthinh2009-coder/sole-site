import { expect, test } from "@playwright/test";
import { skipIntro } from "./helpers";

test.describe("home: the intro", () => {
  test("plays once per session, opens on the bean, tears, and ends on the hero", async ({ page }) => {
    // the intro's end is a timer: hold the clock so a slow load can't end it before we look
    await page.clock.install();
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-intro", "play");
    const intro = page.getByTestId("intro");
    await expect(intro).toBeVisible();
    // two dark halves cut along the same torn line, each with its paper lip
    await expect(intro.locator(".intro-half")).toHaveCount(2);
    await expect(intro.locator(".tear-lip img")).toHaveCount(2);
    expect(await intro.locator(".intro-half--l").evaluate((el) => getComputedStyle(el).clipPath)).toMatch(/^polygon\(/);
    // the bean halves, the shards and the cup are the hero's own, above the dark halves while it plays
    expect(await page.locator(".hero-art").evaluate((el) => getComputedStyle(el).zIndex)).toBe("101");
    await expect(page.locator(".bean")).toHaveCount(2);
    await expect(page.locator(".bean").first()).toHaveCSS("animation-name", "intro-bean");
    await expect(page.locator(".cup-box")).toHaveCSS("animation-name", "intro-cup");
    // it ends by itself (3.3s) on the resting hero
    await page.clock.runFor(3400);
    await expect(html).toHaveAttribute("data-intro", "done");
    await expect(intro).toBeHidden();
    await expect(page.getByTestId("hero-title")).toBeInViewport();
    // once per session
    await page.reload();
    await expect(html).toHaveAttribute("data-intro", "done");
    await expect(intro).toBeHidden();
  });

  test("any input skips it, at once", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "play");
    await page.mouse.click(400, 400);
    await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
    await expect(page.getByTestId("intro")).toBeHidden();
    await expect(page.getByRole("link", { name: "See the menu" })).toBeVisible();
  });

  test("reduced motion: no intro, the hero straight away", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
    await expect(page.getByTestId("intro")).toBeHidden();
    await context.close();
  });
});

test.describe("home: the hero", () => {
  test.beforeEach(async ({ page }) => skipIntro(page));

  test("the kicker, the headline with soul in italic gold, the status line and the two buttons", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hero-kicker")).toHaveText("ŚOLE · COFFEE HOUSE & BAR · ST CLAIR");
    const title = page.getByTestId("hero-title");
    await expect(title).toHaveText("A little European charm, a lot of soul.");
    await expect(title.locator("em")).toHaveText("soul");
    expect(await title.locator("em").evaluate((el) => getComputedStyle(el).color)).toBe("rgb(132, 100, 58)");
    await expect(page.getByTestId("hero-status")).toHaveText("Now open in St Clair · grand opening soon");
    const ctas = page.locator(".hero-ctas a");
    await expect(ctas).toHaveText(["See the menu", "Book a table"]);
    await expect(ctas.first()).toHaveAttribute("href", "/menu/");
    expect(await ctas.first().evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(91, 18, 32)");
    // the cup stands centre-right on the fluted counter, its still painted first
    const cup = (await page.getByTestId("hero-cup").boundingBox())!;
    expect(cup.x + cup.width / 2).toBeGreaterThan(720);
    await expect(page.getByTestId("hero-cup").locator(".cup-still img")).toHaveAttribute("src", /cup-still/);
    await expect(page.locator(".hero-counter .fluted")).toHaveCount(1);
  });

  test("desktop: the three.js cup takes over from the still on the first move, not while loading", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await expect(page.locator(".cup-canvas")).toHaveCount(0);
    await page.mouse.move(720, 450);
    await expect(page.getByTestId("hero-cup")).toHaveAttribute("data-live", { timeout: 15000 });
    await expect(page.locator(".cup-canvas")).toHaveCount(1);
  });

  test("phones (390×844): the cup above the words; the headline and both buttons on the first screen; no 3D", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const cup = (await page.getByTestId("hero-cup").boundingBox())!;
    const title = (await page.getByTestId("hero-title").boundingBox())!;
    expect(cup.y + cup.height).toBeLessThan(title.y);
    expect(cup.y).toBeGreaterThan(56);
    for (const name of ["See the menu", "Book a table"]) {
      const box = (await page.getByRole("link", { name, exact: true }).first().boundingBox())!;
      expect(box.y + box.height, name).toBeLessThanOrEqual(844);
    }
    expect(title.y + title.height).toBeLessThan(844);
    await page.waitForTimeout(2500);
    await expect(page.locator(".cup-canvas")).toHaveCount(0);
  });
});

test.describe("home: below the hero", () => {
  test.beforeEach(async ({ page }) => skipIntro(page));

  test("the journey: four moments with their labels, torn apart by the scroll on desktop", async ({ page }) => {
    await page.goto("/");
    const journey = page.getByTestId("journey");
    await expect(journey.getByTestId("moment-label")).toHaveText(["7 AM · COFFEE", "10 AM · BRUNCH", "1 PM · DELI", "7 PM · BAR"]);
    await expect(journey.locator(".moment-line")).toHaveText(["First light, first pour.", "Long mornings, slow plates.", "Focaccia, wrapped to go.", "Evenings under the arches."]);
    await expect(journey).toHaveAttribute("data-mode", "scrub");
    await expect(journey.locator(".journey-rail li")).toHaveCount(4);
    // scrolled into the first tear: the coffee photo's halves part, the paper lips go with them
    const top = await journey.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const span = await journey.evaluate((el) => (el as HTMLElement).offsetHeight - window.innerHeight);
    await page.evaluate((y) => window.scrollTo(0, y), top + span / 6);
    const coffee = page.getByTestId("moment-coffee");
    await expect.poll(() => coffee.evaluate((el) => Number(el.style.getPropertyValue("--t")))).toBeGreaterThan(0.3);
    expect(await coffee.locator(".moment-half--l").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)).toBeLessThan(-100);
    expect(await coffee.locator(".moment-half--r").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)).toBeGreaterThan(100);
    // the end of the section: the bar, the last diamond gold
    await page.evaluate((y) => window.scrollTo(0, y), top + span);
    await expect(journey).toHaveAttribute("data-active", "3");
  });

  test("phones: stacked panels whose page tears open as they come in", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const coffee = page.getByTestId("moment-coffee");
    await expect(page.getByTestId("journey")).toHaveAttribute("data-armed");
    await coffee.scrollIntoViewIfNeeded();
    await expect(coffee).toHaveAttribute("data-in");
    await expect(coffee).toHaveCSS("animation-name", "tear-open");
    const boxes = await page.locator(".moment").evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));
    expect(boxes).toEqual([844, 844, 844, 844]);
  });

  test("signatures: three panels change with the scroll, the giant name behind each drink, prices from the menu", async ({ page }) => {
    await page.goto("/");
    const sigs = page.getByTestId("signatures");
    const panels = sigs.getByTestId("signature");
    await expect(panels.locator(".sig-giant")).toHaveText(["Cappuccino", "Iced Latte", "Aperol Spritz"]);
    await expect(panels.locator(".sig-num")).toHaveText(["01", "02", "03"]);
    await expect(sigs.getByTestId("signature-price")).toHaveText(["$5.50", "$7.00", "$16.00"]);
    const top = await sigs.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const span = await sigs.evaluate((el) => (el as HTMLElement).offsetHeight - window.innerHeight);
    for (const [i, at] of [0.1, 0.5, 0.9].entries()) {
      await page.evaluate((y) => window.scrollTo(0, y), top + span * at);
      await expect(sigs).toHaveAttribute("data-active", String(i));
      await expect(panels.nth(i)).toHaveAttribute("data-on", "true");
    }
    // the giant type is huge and tone-on-tone
    expect(parseFloat(await panels.first().locator(".sig-giant").evaluate((el) => getComputedStyle(el).fontSize))).toBeGreaterThan(250);
    // Add to order uses the cart
    await page.getByTestId("sig-add-bar--aperol-spritz").click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.getByTestId("cart-count")).toHaveText("1");
  });

  test("phones: the signatures swipe", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const row = page.getByTestId("signatures").locator(".sigs-row");
    expect(await row.evaluate((el) => getComputedStyle(el).scrollSnapType)).toMatch(/x mandatory/);
    expect(await row.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  });

  test("the niche teaser: four dishes in lit arches, and the menu link", async ({ page }) => {
    await page.goto("/");
    const niches = page.getByTestId("home-niches");
    await expect(niches.locator(".caps").first()).toHaveText("THE MENU");
    await expect(niches.locator("h2")).toHaveText("Every dish has its own arch.");
    await expect(niches.locator(".niche-name")).toHaveText(["Cappuccino", "Eggs on Toast", "Mortadella Focaccia", "Aperol Spritz"]);
    await expect(niches.locator(".niche .arch").first()).toHaveAttribute("data-run", "hover");
    await expect(niches.getByTestId("niches-menu-link")).toHaveText("See the full menu");
    await niches.locator(".niche").first().click();
    await expect(page).toHaveURL(/\/menu\/\?item=coffee--cappuccino/);
    await expect(page.getByTestId("item-sheet")).toContainText("Cappuccino");
  });

  test("the poster follows the opening status: grand opening soon, no date, an Instagram button", async ({ page }) => {
    await page.goto("/");
    const poster = page.getByTestId("grand-opening");
    await expect(poster).toHaveAttribute("data-kind", "soon");
    await expect(poster.locator("h2")).toHaveText("Grand opening soon");
    await expect(poster).toContainText("We're pouring in St Clair while we get ready for the big day. Follow along for the date.");
    await expect(poster.getByTestId("grand-opening-instagram")).toHaveAttribute("href", "https://www.instagram.com/sole.coffee.house.bar/");
    await expect(poster).not.toContainText(/free|\d{1,2}(st|nd|rd|th)?\s(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i);
    expect(await poster.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(91, 18, 32)");
    expect(await poster.locator(".poster").evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(246, 240, 230)");
  });

  test("the nav and footer links work", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    for (const [name, url] of [
      ["Menu", /\/menu\/$/],
      ["Society", /\/society\/$/],
      ["Visit", /\/visit\/$/],
    ] as const) {
      await Promise.all([page.waitForURL(url), page.getByTestId("site-nav").getByRole("link", { name, exact: true }).click()]);
      await expect(page.locator("h1")).toBeVisible();
    }
    await page.getByTestId("nav-logo").click();
    await expect(page).toHaveURL(/\/$/);
    await page.getByTestId("footer").getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about\/$/);
  });
});
