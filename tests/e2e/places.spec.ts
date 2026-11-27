import { expect, test } from "@playwright/test";

test.describe("/about", () => {
  test("opens on a lit arch on the burgundy wall; the LED line draws once; the counter opens to full width on scroll", async ({ page }) => {
    await page.goto("/about/");
    const open = page.getByTestId("about-opening");
    await expect(open).toHaveAttribute("data-mode", "scroll");
    await expect(page.locator("h1")).toHaveText("The journey of ŚOLE.");
    expect(await open.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(91, 18, 32)");
    await expect(open.locator("img")).toHaveAttribute("src", /venue-counter/);
    // the edge-line: arch-light, drawn by a dash offset, once
    const led = open.locator(".about-led path");
    expect(await open.locator(".about-led").evaluate((el) => getComputedStyle(el).stroke)).toBe("rgb(232, 185, 135)");
    await expect(led).toHaveCSS("animation-name", "led-draw");
    await expect(led).toHaveCSS("animation-iteration-count", "1");
    // at the top the photo is clipped to the arch: about a fifth of the width
    const photo = open.locator(".about-band-photo");
    expect(await photo.evaluate((el) => getComputedStyle(el).clipPath)).toMatch(/^inset\(/);
    expect(await open.evaluate((el) => getComputedStyle(el).getPropertyValue("--p"))).toMatch(/^0(\.0+)?$/);
    // scrolled through, the clip has opened all the way
    await page.evaluate(() => window.scrollTo(0, document.querySelector<HTMLElement>(".about-open")!.offsetHeight));
    await expect.poll(() => open.evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--p")))).toBe(1);
    // only clip-path and transform change: the layout box of the photo never does
    const box = await photo.boundingBox();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => open.evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--p")))).toBe(0);
    expect((await photo.boundingBox())!.width).toBe(box!.width);
  });

  test("the story as an editorial spread: two columns, a drop cap, one pull-quote; then Come say hello.", async ({ page }) => {
    await page.goto("/about/");
    const story = page.getByTestId("about-story");
    await expect(story.locator(".about-cols p")).toHaveCount(4);
    await expect(story.locator(".about-lead")).toContainText("Inspired by the charm of European cafés");
    expect(await story.locator(".about-lead").evaluate((el) => getComputedStyle(el, "::first-letter").float)).toBe("left");
    expect(await story.locator(".about-cols").first().evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(2);
    await expect(story.locator("blockquote")).toHaveCount(1);
    await expect(story.locator("blockquote p")).toHaveText("The best moments happen around a table.");
    await expect(story).toContainText("We have created a home away from home.");
    await expect(page.locator(".about-end h2")).toHaveText("Come say hello.");
    await expect(page.locator(".about-end-ctas a")).toHaveText([/^Book a table$/, /^Get directions/]);
    await expect(page.locator(".about-end-ctas a").first()).toHaveAttribute("href", "/book/");
    await expect(page.getByTestId("about-directions")).toHaveAttribute("href", /google\.com\/maps/);
  });

  test("reduced motion: the arch simply stays; nothing is pinned", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/about/");
    const open = page.getByTestId("about-opening");
    await expect(open).not.toHaveAttribute("data-mode", "scroll");
    expect(await open.locator(".about-open-pin").evaluate((el) => getComputedStyle(el).position)).toBe("relative");
    expect(await open.locator(".about-led path").evaluate((el) => getComputedStyle(el).strokeDashoffset)).toBe("0px");
    await context.close();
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
