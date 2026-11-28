import { expect, test } from "@playwright/test";

test.describe("/about", () => {
  test("the condensed A LITTLE EUROPEAN CHARM with the latte pill, A LOT OF SOUL in sand (a deeper sand on cream, for contrast), the intro on the right", async ({ page }) => {
    await page.goto("/about/");
    const hero = page.getByTestId("about-hero");
    const h1 = page.locator("h1");
    await expect(h1).toHaveText("A little European charm a lot of soul");
    expect(await h1.evaluate((el) => [getComputedStyle(el).fontFamily, getComputedStyle(el).textTransform])).toEqual([expect.stringMatching(/oswald/i), "uppercase"]);
    await expect(h1.locator(".ab-line").first().locator(".ipill img")).toHaveAttribute("src", /pill-latte/);
    expect(await h1.locator(".ab-line.tone-sand").evaluate((el) => getComputedStyle(el).color)).toBe("rgb(201, 154, 82)");
    const lead = hero.locator(".ab-lead");
    await expect(lead).toContainText("Inspired by the charm of European cafés");
    const title = (await h1.boundingBox())!;
    const intro = (await lead.boundingBox())!;
    expect(intro.x).toBeGreaterThan(title.x + title.width * 0.5);
  });

  test("the mosaic (the venue large, the pendant tall and offset), the story with a pull quote, the burgundy band, the details, the close", async ({ page }) => {
    await page.goto("/about/");
    const mosaic = page.getByTestId("about-mosaic");
    await expect(mosaic.locator(".ab-mosaic-big img")).toHaveAttribute("src", /about-hero-land/);
    await expect(mosaic.locator(".ab-mosaic-tall img")).toHaveAttribute("src", /about-detail-pendant/);
    const big = (await mosaic.locator(".ab-mosaic-big").boundingBox())!;
    const tall = (await mosaic.locator(".ab-mosaic-tall").boundingBox())!;
    expect(big.width).toBeGreaterThan(tall.width * 1.5);
    expect(tall.height).toBeGreaterThan(tall.width);
    expect(tall.y).toBeGreaterThan(big.y + 30);

    const story = page.getByTestId("about-story");
    await expect(story.locator("blockquote")).toHaveCount(1);
    await expect(story.locator("blockquote p")).toHaveText("The best moments happen around a table.");
    await expect(story).toContainText("We have created a home away from home.");

    const band = page.getByTestId("about-band");
    expect(await band.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(91, 18, 32)");
    await expect(band.locator(".ab-band-title")).toHaveText(["COFFEE", "BRUNCH", "DELI", "BAR"]);
    await expect(band.locator(".ab-band-sticker img")).toHaveCount(4);

    const grid = page.getByTestId("about-grid");
    await expect(grid.locator("figcaption")).toHaveText(["The cups", "The pour", "The counter"]);
    await expect(grid.locator("img").first()).toHaveAttribute("src", /about-detail-cups/);
    await expect(page.locator(".ab-close h2")).toHaveText("Find us in St Clair");
    await expect(page.locator(".ab-close-ctas a")).toHaveText(["Visit", "Book a table"]);
    await expect(page.locator(".ab-close-ctas a").first()).toHaveAttribute("href", "/visit/");
    await expect(page.locator(".ab-close-ctas a").nth(1)).toHaveAttribute("href", "/book/");
  });

  test("phones: the title fits, the mosaic stays two-up, the band two columns", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/about/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const h1 = (await page.locator("h1").boundingBox())!;
    expect(h1.x + h1.width).toBeLessThanOrEqual(390);
    const big = (await page.locator(".ab-mosaic-big").boundingBox())!;
    const tall = (await page.locator(".ab-mosaic-tall").boundingBox())!;
    expect(tall.x).toBeGreaterThan(big.x + big.width - 1);
    const cols = await page.locator(".ab-band-col").evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().left))).size);
    expect(cols).toBe(2);
  });
});

test.describe("/visit", () => {
  test("the condensed FIND US IN ST CLAIR with a pill; the demo address, hours and contact on an ivory ticket; no tel: or mailto: while they are placeholders", async ({ page }) => {
    await page.goto("/visit/");
    const h1 = page.locator("h1");
    await expect(h1).toHaveText("Find us in St Clair");
    expect(await h1.evaluate((el) => getComputedStyle(el).textTransform)).toBe("uppercase");
    await expect(h1.locator(".ipill img")).toHaveCount(1);
    await expect(page.getByTestId("visit-opening")).toContainText("Grand opening — details on Instagram");
    await expect(page.getByTestId("visit-opening").getByRole("link")).toHaveAttribute("href", "https://www.instagram.com/sole.coffee.house.bar/");
    const ticket = page.getByTestId("visit-card");
    expect(await ticket.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(246, 240, 230)");
    await expect(ticket).toContainText("St Clair, Adelaide");
    await expect(page.getByTestId("visit-address")).toHaveText("Shop 0, St Clair, SA 5011");
    await expect(page.getByTestId("visit-hours")).toContainText("Monday – Friday");
    await expect(page.getByTestId("visit-hours")).toContainText("7:00am – 5:00pm");
    for (const id of ["visit-address", "visit-hours", "visit-phone", "visit-email"]) {
      await expect(page.getByTestId(id).locator("[data-demo]").first()).toHaveAttribute("aria-describedby", "demo-note");
    }
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
    await expect(page.getByTestId("visit-directions")).toHaveAttribute("href", /google\.com\/maps\/search\/\?api=1&query=St%20Clair%20SA%205011/);
    // how to find us: three lines
    await expect(page.getByTestId("visit-find").locator("h2")).toHaveText("How to find us");
    await expect(page.getByTestId("visit-find").locator("li")).toHaveCount(3);
  });

  test("the map waits in a rounded card with a burgundy border and loads only when asked for", async ({ page }) => {
    await page.goto("/visit/");
    const map = page.getByTestId("visit-map");
    await expect(map.locator("iframe")).toHaveCount(0);
    const card = map.locator(".map-card");
    expect(await card.evaluate((el) => [getComputedStyle(el).borderTopColor, getComputedStyle(el).borderTopLeftRadius])).toEqual(["rgb(91, 18, 32)", "18px"]);
    await expect(map).toContainText("Shows the suburb until the street address is confirmed.");
    // keep the test offline: the frame's own content is not what is being checked
    await page.route(/google\.com\/maps/, (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<p>map</p>" }));
    await page.getByTestId("map-show").click();
    await expect(page.getByTestId("map-frame")).toHaveAttribute("src", /google\.com\/maps\?q=St%20Clair%20SA%205011&output=embed/);
  });
});

test("404: a plain page with the way back", async ({ page }) => {
  await page.goto("/nope/");
  await expect(page.locator("h1")).toHaveText("Not on the menu.");
  await expect(page.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
});
