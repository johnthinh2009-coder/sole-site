import { expect, test } from "@playwright/test";

test.describe("/about", () => {
  test("the venue full-bleed with a giant ŚOLE wordmark across its top third", async ({ page }) => {
    await page.goto("/about/");
    const hero = page.getByTestId("about-hero");
    await expect(page.locator("h1")).toContainText("The journey of ŚOLE.");
    await expect(hero.locator(".ab-hero-pic img")).toHaveAttribute("src", /about-hero-land/);
    const box = (await hero.boundingBox())!;
    expect(box.width).toBe(1440);
    const mark = (await page.getByTestId("about-wordmark").boundingBox())!;
    expect(mark.y + mark.height).toBeLessThan(box.y + box.height / 2.2);
    expect(mark.width).toBeGreaterThan(400);
    expect(await page.getByTestId("about-wordmark").evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(246, 240, 230)");
  });

  test("the story set editorially: a drop cap, a pull quote, ◆ dividers; the magazine grid; then Find us in St Clair.", async ({ page }) => {
    await page.goto("/about/");
    const story = page.getByTestId("about-story");
    await expect(story.locator(".ab-text p")).toHaveCount(4);
    await expect(story.locator(".ab-lead")).toContainText("Inspired by the charm of European cafés");
    expect(await story.locator(".ab-lead").evaluate((el) => getComputedStyle(el, "::first-letter").float)).toBe("left");
    await expect(story.locator("blockquote")).toHaveCount(1);
    await expect(story.locator("blockquote p")).toHaveText("The best moments happen around a table.");
    await expect(story.locator(".diamond-rule")).toHaveCount(2);
    await expect(story).toContainText("We have created a home away from home.");
    const grid = page.getByTestId("about-grid");
    await expect(grid.locator("figcaption")).toHaveText(["The pendants", "The cups", "The pour", "The counter"]);
    await expect(grid.locator("img").first()).toHaveAttribute("src", /about-detail-pendant/);
    await expect(page.locator(".ab-close h2")).toHaveText("Find us in St Clair.");
    await expect(page.locator(".ab-close-ctas a")).toHaveText(["Visit", "Book a table"]);
    await expect(page.locator(".ab-close-ctas a").first()).toHaveAttribute("href", "/visit/");
  });

  test("phones: the portrait photo, the wordmark still across the top", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/about/");
    await expect.poll(() => page.getByTestId("about-hero").locator("img").evaluate((el) => (el as HTMLImageElement).currentSrc)).toMatch(/about-hero-port/);
    expect((await page.getByTestId("about-wordmark").boundingBox())!.y).toBeLessThan(300);
  });
});

test.describe("/visit", () => {
  test("St Clair, Adelaide, with the demo address, hours and contact flagged; no tel: or mailto: links while they are placeholders", async ({ page }) => {
    await page.goto("/visit/");
    await expect(page.locator("h1")).toHaveText("St Clair, Adelaide");
    await expect(page.getByTestId("visit-opening")).toContainText("Grand opening — details on Instagram");
    await expect(page.getByTestId("visit-opening").getByRole("link")).toHaveAttribute("href", "https://www.instagram.com/sole.coffee.house.bar/");
    await expect(page.getByTestId("visit-address")).toHaveText("Shop 0, St Clair, SA 5011");
    await expect(page.getByTestId("visit-hours")).toContainText("Monday – Friday");
    await expect(page.getByTestId("visit-hours")).toContainText("7:00am – 5:00pm");
    for (const id of ["visit-address", "visit-hours", "visit-phone", "visit-email"]) {
      await expect(page.getByTestId(id).locator("[data-demo]").first()).toHaveAttribute("aria-describedby", "demo-note");
    }
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
    await expect(page.getByTestId("visit-directions")).toHaveAttribute("href", /google\.com\/maps\/search\/\?api=1&query=St%20Clair%20SA%205011/);
  });

  test("the map waits in a lit arch and loads only when asked for", async ({ page }) => {
    await page.goto("/visit/");
    const map = page.getByTestId("visit-map");
    await expect(map.locator("iframe")).toHaveCount(0);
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
