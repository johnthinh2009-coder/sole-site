import { expect, test } from "@playwright/test";
import { skipIntro } from "./helpers";

test.describe("home: the intro", () => {
  test("plays once per session: the bean on warm brown, the tear, the sand cup rising through the gap; ends on the hero", async ({ page }) => {
    // the intro's end is a timer: hold the clock so a slow load can't end it before we look
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-intro", "play");
    const intro = page.getByTestId("intro");
    await expect(intro).toBeVisible();
    // two warm dark brown halves cut along the same torn line, each with its paper lip, and the bean
    await expect(intro.locator(".intro-half")).toHaveCount(2);
    expect(await intro.locator(".intro-half--l").evaluate((el) => getComputedStyle(el).backgroundImage)).toMatch(/rgb\(58, 26, 18\)/);
    expect(await intro.locator(".intro-half--l").evaluate((el) => getComputedStyle(el).clipPath)).toMatch(/^polygon\(/);
    await expect(intro.locator(".tear-lip img")).toHaveCount(2);
    await expect(intro.locator(".ibean")).toHaveCount(2);
    await expect(page.getByTestId("cup-sand").locator(".cup-in")).toHaveCSS("animation-name", "intro-cup");
    // the sand cup comes up above the dark halves
    expect(Number(await page.getByTestId("cup-sand").evaluate((el) => getComputedStyle(el).zIndex))).toBeGreaterThan(20);
    // it ends by itself within 1.8s, on the resting hero
    await page.clock.runFor(1850);
    await expect(html).toHaveAttribute("data-intro", "done");
    await expect(intro).toBeHidden();
    await expect(page.getByTestId("hero-title")).toBeInViewport();
    await page.reload();
    await expect(html).toHaveAttribute("data-intro", "done");
  });

  test("any input skips it, at once", async ({ page }) => {
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "play");
    await page.mouse.click(400, 400);
    await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
    await expect(page.getByTestId("intro")).toBeHidden();
    await expect(page.getByTestId("shop-now")).toBeVisible();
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

test.describe("home: the hero, as in the clip", () => {
  test.beforeEach(async ({ page }) => skipIntro(page));

  test("four cups placed like the clip, stickers, three stats, and the compact title with Shop now bottom left", async ({ page }) => {
    await page.goto("/");
    const box = async (id: string) => (await page.getByTestId(id).locator(".cup-fly").boundingBox())!;
    const burgundy = await box("cup-burgundy");
    const sand = await box("cup-sand");
    const charcoal = await box("cup-charcoal");
    const terracotta = await box("cup-terracotta");
    // burgundy cut by the top edge at the left; sand the largest; charcoal right of it and lower; terracotta off the right edge
    expect(burgundy.y).toBeLessThan(0);
    expect(burgundy.x + burgundy.width / 2).toBeLessThan(sand.x + sand.width / 2);
    expect(sand.height).toBeGreaterThan(charcoal.height * 0.95);
    expect(sand.height / 900).toBeGreaterThan(0.7);
    expect(charcoal.x).toBeGreaterThan(sand.x);
    expect(charcoal.y).toBeGreaterThan(sand.y);
    expect(terracotta.x + terracotta.width).toBeGreaterThan(1440);
    await expect(page.locator(".clip-stickers .sticker")).toHaveCount(3);
    await expect(page.getByTestId("hero-stats").locator("dt")).toHaveText(["30+", "4", "1"]);
    await expect(page.getByTestId("hero-stats").locator("dd")).toHaveText(["Dishes", "Moments", "St Clair"]);
    const title = page.getByTestId("hero-title");
    await expect(title.locator(".clip-line")).toHaveText(["A little European charm,", "a lot of soul."]);
    expect(await title.evaluate((el) => getComputedStyle(el).fontWeight)).toBe("700");
    const shop = page.getByTestId("shop-now");
    await expect(shop).toHaveText("Shop now");
    await expect(shop).toHaveAttribute("href", "/menu/");
    const t = (await title.boundingBox())!;
    expect(t.x).toBeLessThan(200);
    expect(t.y).toBeGreaterThan(600);
    // a thin bar with no background at the top, the six pages in small caps
    const nav = page.getByTestId("site-nav");
    await expect(nav.locator(".nav-link")).toHaveText(["Home", "Menu", "Book", "Society", "About", "Visit"]);
    expect(await nav.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    // cream with window light; no three.js anywhere
    expect(await page.locator(".clip-pin").evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(243, 233, 221)");
    await expect(page.locator("canvas")).toHaveCount(0);
  });

  test("scrolling: the charcoal cup comes to the middle, straightens and grows; the others leave; Secret Sauce builds round it", async ({ page }) => {
    await page.goto("/");
    const charcoal = page.getByTestId("cup-charcoal");
    const before = (await charcoal.locator(".cup-fly").boundingBox())!;
    await page.evaluate(() => window.scrollTo(0, window.innerHeight));
    await expect.poll(() => page.locator(".clip-pin").evaluate((el) => Number(el.style.getPropertyValue("--p")))).toBe(1);
    const after = (await charcoal.locator(".cup-fly").boundingBox())!;
    expect(Math.abs(after.x + after.width / 2 - 720)).toBeLessThan(20);
    expect(after.height).toBeGreaterThan(before.height * 1.25);
    expect(await charcoal.locator(".cup-tilt").evaluate((el) => getComputedStyle(el).transform)).toMatch(/^matrix\(1, 0, 0, 1|^none/);
    expect(Number(await page.getByTestId("cup-sand").locator(".cup-fly").evaluate((el) => getComputedStyle(el).opacity))).toBe(0);
    const sauce = page.getByTestId("sauce");
    expect(Number(await sauce.evaluate((el) => getComputedStyle(el).opacity))).toBe(1);
    await expect(sauce.locator(".sauce-label")).toHaveText("Secret Sauce");
    await expect(sauce.locator(".sauce-question")).toHaveText("What's our secret?");
    await expect(sauce.locator(".sauce-line")).toHaveText(["SLOW-POURED", "FRESH BEANS", "FRESHLY", "BAKED DAILY"]);
    await expect(sauce.locator(".pill img")).toHaveCount(3);
    // the stage still holds Secret Sauce on screen
    expect((await page.locator(".clip-pin").boundingBox())!.y).toBe(0);
  });

  test("phones (390×844): the cups in the top part, the title and Shop now at the bottom, all on the first screen; stats hidden", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const sand = (await page.getByTestId("cup-sand").boundingBox())!;
    expect(sand.y + sand.height).toBeLessThan(844 * 0.62);
    await expect(page.getByTestId("hero-stats")).toBeHidden();
    const shop = (await page.getByTestId("shop-now").boundingBox())!;
    expect(shop.y + shop.height).toBeLessThanOrEqual(844);
    const t = (await page.getByTestId("hero-title").boundingBox())!;
    expect(t.y).toBeGreaterThan(sand.y + sand.height - 40);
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
