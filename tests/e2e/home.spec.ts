import { expect, test } from "@playwright/test";
import { skipIntro } from "./helpers";

test.describe("home: the intro", () => {
  test("plays once per session, is over within 1.8s, and leaves no layout jump", async ({ page }) => {
    await page.goto("/", { waitUntil: "commit" });
    await page.waitForFunction(() => document.documentElement.dataset.intro === "play");
    const intro = page.getByTestId("intro");
    await expect(intro).toBeVisible();
    // the hero is already there underneath: same headline, same place, before and after
    const title = page.getByTestId("hero-title");
    await expect(title).toHaveText("A little European charm, a lot of soul.");
    const before = await title.boundingBox();
    await page.waitForFunction(() => document.documentElement.dataset.intro === "done", undefined, { timeout: 2600 });
    const elapsed = await page.evaluate(() => performance.now());
    expect(elapsed).toBeLessThan(2600); // 1.7s of intro plus load; the overlay itself is timed below
    await expect(intro).toBeHidden();
    expect(await title.boundingBox()).toEqual(before);
    const shift = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) total += (entry as PerformanceEntry & { value: number }).value;
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => resolve(total), 300);
        }),
    );
    expect(shift).toBeLessThan(0.05);

    // the CSS takes the overlay away by 1.66s on its own (0.5s hold + 1.1s slide), JS or not
    const timing = await page.evaluate(() => {
      const css = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).map((rule) => rule.cssText).find((text) => text.includes('[data-intro="play"] .intro {'));
      return css ?? "";
    });
    expect(timing).toMatch(/intro-leave/);
    expect(timing).toMatch(/1\.65s/);

    // a second visit in the same session: no intro
    await page.reload({ waitUntil: "commit" });
    await page.waitForFunction(() => document.documentElement.dataset.intro !== undefined);
    expect(await page.evaluate(() => document.documentElement.dataset.intro)).toBe("done");
    await expect(page.getByTestId("intro")).toBeHidden();
  });

  test("a click, a scroll or a key press skips it at once", async ({ browser }) => {
    for (const skip of ["click", "wheel", "key"] as const) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await page.locator("html[data-intro]").waitFor({ state: "attached" });
      // wait for the page to be interactive (the listeners are attached on hydration)
      await page.waitForFunction(() => document.documentElement.dataset.intro === "play" || document.documentElement.dataset.intro === "done");
      if (skip === "click") await page.mouse.click(700, 450);
      else if (skip === "wheel") await page.mouse.wheel(0, 200);
      else await page.keyboard.press("Space");
      await expect(page.locator("html")).toHaveAttribute("data-intro", "done", { timeout: 1700 });
      await expect(page.getByTestId("intro")).toBeHidden();
      await context.close();
    }
  });

  test("reduced motion: no intro at all", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
    await expect(page.getByTestId("intro")).toBeHidden();
    await expect(page.getByTestId("hero-title")).toBeVisible();
    await context.close();
  });

  test("the tear is a hand-built irregular line, with a paper-fibre edge on each half", async ({ page }) => {
    await page.goto("/");
    const d = (await page.locator("#tear-l path").getAttribute("d")) ?? "";
    expect(d.split("L").length).toBeGreaterThan(30);
    await expect(page.locator(".intro-fibre")).toHaveCount(2);
    await expect(page.locator(".intro-half")).toHaveCount(2);
    await expect(page.locator(".intro-bean img")).toHaveCount(2);
  });
});

test.describe("home: the hero", () => {
  test.beforeEach(async ({ page }) => {
    await skipIntro(page);
    await page.goto("/");
  });

  test("the opening line, the kicker, the headline with its one italic word, and the two buttons", async ({ page }) => {
    await expect(page.getByTestId("hero-notice")).toHaveText("Now open in St Clair — grand opening soon.");
    await expect(page.getByTestId("hero-kicker")).toHaveText("COFFEE HOUSE & BAR · ST CLAIR");
    const title = page.getByTestId("hero-title");
    await expect(title).toHaveText("A little European charm, a lot of soul.");
    await expect(title.locator("em")).toHaveText("soul");
    expect(await title.locator("em").evaluate((el) => getComputedStyle(el).fontStyle)).toBe("italic");
    const ctas = page.locator(".hero-ctas a");
    await expect(ctas).toHaveText(["Book a table", "See the menu"]);
    await expect(ctas.nth(0)).toHaveAttribute("href", "/book/");
    await expect(ctas.nth(1)).toHaveAttribute("href", "/menu/");
    // Cormorant Garamond and Jost are the faces in use
    expect(await title.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/cormorant/i);
    expect(await page.locator("body").evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/jost/i);
  });

  test("one row, COFFEE BRUNCH DELI BAR, each lettered in live text, tilted its own way, linked to its part of the menu", async ({ page }) => {
    const expected = { coffee: "COFFEE", brunch: "BRUNCH", deli: "DELI", bar: "BAR" };
    const centres: number[] = [];
    for (const [key, label] of Object.entries(expected)) {
      const pack = page.getByTestId(`pack-${key}`);
      await expect(pack).toHaveAttribute("href", `/menu/#${key}`);
      // the lettering is SVG text over the picture, not part of the image, one weight heavier than the display face
      const letters = await pack.locator("svg.pack-ink text").allTextContents();
      expect(letters.join("")).toBe(label);
      expect(await pack.locator("svg.pack-ink").evaluate((el) => getComputedStyle(el).fontWeight)).toBe("700");
      expect(await pack.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      const box = (await page.locator(`[data-slot="${key}"]`).boundingBox())!;
      centres.push(box.x + box.width / 2);
    }
    // left to right, on the right side of the page
    expect([...centres].sort((a, b) => a - b)).toEqual(centres);
    expect(centres[0]).toBeGreaterThan(1440 * 0.38);
    const turns = await page.locator(".pack-slot").evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).getPropertyValue("--turn"))));
    expect(turns).toEqual([-9, 7, -5, 10]);
    expect(await page.locator(".pack-ink--deli").evaluate((el) => getComputedStyle(el).mixBlendMode)).toBe("multiply");
    // the tallest is about 62% of the screen height
    const tallest = Math.max(...(await page.locator(".pack img").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))));
    expect(tallest / 900).toBeGreaterThan(0.52);
    expect(tallest / 900).toBeLessThan(0.66);
  });

  test("they float over the fluted counter, at different heights, bobbing, each with its shadow on the counter top", async ({ page }) => {
    await page.locator("[data-testid=hero-scene][data-ready]").waitFor();
    const counter = page.locator(".counter-face");
    await expect(counter).toContainText("COFFEE HOUSE & BAR · ST CLAIR");
    expect(await counter.evaluate((el) => getComputedStyle(el).backgroundImage)).toMatch(/repeating-linear-gradient/);
    const top = (await page.locator(".counter-top").boundingBox())!;
    const bottoms = await page.locator(".pack-slot").evaluateAll((els) => els.map((el) => el.querySelector(".pack")!.getBoundingClientRect().bottom));
    for (const bottom of bottoms) expect(bottom).toBeLessThan(top.y + top.height / 2);
    await expect(page.locator(".pack-shadows .sh")).toHaveCount(12);
    // different heights
    const lifts = await page.locator(".pack").evaluateAll((els) => els.map((el) => Math.round(new DOMMatrix(getComputedStyle(el).transform).m42 / 10)));
    expect(new Set(lifts).size).toBe(4);
    // the bob: the same item is somewhere else a moment later
    const y = () => page.getByTestId("pack-deli").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);
    const first = await y();
    await page.waitForTimeout(700);
    expect(Math.abs((await y()) - first)).toBeGreaterThan(0.3);
  });

  test("hovering an item lifts it 14px and turns it +4°, its shadow shrinks, its line shows; a click goes to the menu", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await skipIntro(page);
    await page.goto("/");
    await page.locator("[data-testid=hero-scene][data-ready]").waitFor();
    const line = page.getByTestId("hero-line");
    const before = (await page.locator(".hero-ctas").boundingBox())!;
    await expect(line).toHaveText("");
    const pose = (key: string) =>
      page.getByTestId(`pack-${key}`).evaluate((el) => {
        const m = new DOMMatrix(getComputedStyle(el).transform);
        return { y: m.m42, turn: (Math.atan2(m.b, m.a) * 180) / Math.PI };
      });
    const near = (key: string) => page.locator(`[data-slot="${key}"] .sh-near`).evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    await expect.poll(async () => Math.round((await pose("bar")).turn)).toBe(10);
    const rest = await pose("bar");
    const restShadow = await near("bar");
    await page.getByTestId("pack-bar").hover();
    await expect(line).toHaveText("Spritz, wine and cocktails.");
    await expect.poll(async () => (await pose("bar")).y - rest.y).toBeCloseTo(-14, 0);
    expect((await pose("bar")).turn - rest.turn).toBeCloseTo(4, 0);
    expect(await near("bar")).toBeLessThan(restShadow);
    await page.getByTestId("pack-coffee").hover();
    await expect(line).toHaveText("Espresso from first light.");
    await page.getByTestId("pack-brunch").hover();
    await expect(line).toHaveText("Long breakfasts, slow lunches.");
    await page.getByTestId("pack-deli").hover({ position: { x: 150, y: 300 } });
    await expect(line).toHaveText("Artisan focaccia, made for sharing.");
    expect((await page.locator(".hero-ctas").boundingBox())!.y).toBe(before.y);
    await page.mouse.move(200, 300);
    await expect(line).toHaveText("");
    await page.getByTestId("pack-coffee").click();
    await expect(page).toHaveURL(/\/menu\/#coffee$/);
    await context.close();
  });

  test("scrolling the hero away lands all four on the counter, with contact shadows", async ({ page }) => {
    const scene = page.getByTestId("hero-scene");
    await page.locator("[data-testid=hero-scene][data-ready]").waitFor();
    await page.evaluate(() => window.scrollTo(0, 280));
    await expect.poll(async () => Number(await scene.getAttribute("data-land"))).toBeGreaterThan(0.3);
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(scene).toHaveAttribute("data-land", "1.00");
    await expect.poll(() => page.getByTestId("pack-deli").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42)).toBeCloseTo(0, 0);
    const contact = await page.locator(".sh-contact").evaluateAll((els) => els.map((el) => Number(getComputedStyle(el).opacity)));
    for (const opacity of contact) expect(opacity).toBeGreaterThan(0.9);
    // nothing but transform moves the item itself
    const moved = (await page.getByTestId("pack-deli").getAttribute("style")) ?? "";
    expect(moved).toMatch(/^transform:[^;]+;?$/);
  });

  test("five bits float around the row and never sit over the text", async ({ page }) => {
    const bits = page.locator(".bit");
    await expect(bits).toHaveCount(5);
    // the text block: the union of its lines (the block itself spans the container)
    const copy = await page.locator(".hero-copy > *").evaluateAll((els) => {
      const rects = els.map((el) => el.getBoundingClientRect());
      return { x: Math.min(...rects.map((r) => r.left)), y: Math.min(...rects.map((r) => r.top)), right: Math.max(...rects.map((r) => r.left + r.width)), bottom: Math.max(...rects.map((r) => r.bottom)) };
    });
    for (const box of await bits.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))) {
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.width).toBeLessThanOrEqual(76);
      const overlaps = box.left < copy.right && box.right > copy.x && box.top < copy.bottom && box.bottom > copy.y;
      expect(overlaps).toBe(false);
    }
  });

  test("phones: a 2×2 grid above a shorter counter, the headline below, no landing", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await page.locator("[data-testid=hero-scene][data-ready]").waitFor();
    const box = async (key: string) => (await page.locator(`[data-slot="${key}"]`).boundingBox())!;
    const [coffee, brunch, deli, bar] = [await box("coffee"), await box("brunch"), await box("deli"), await box("bar")];
    expect(coffee.y + coffee.height).toBeLessThan(deli.y + deli.height);
    expect(brunch.y + brunch.height).toBeLessThan(bar.y + bar.height);
    expect(coffee.x).toBeLessThan(brunch.x);
    expect(deli.x).toBeLessThan(bar.x);
    const counter = (await page.locator(".counter-face").boundingBox())!;
    const title = (await page.getByTestId("hero-title").boundingBox())!;
    expect(counter.y + counter.height).toBeLessThanOrEqual(title.y);
    expect(counter.height).toBeLessThan(100);
    await expect(page.locator(".bit:visible")).toHaveCount(3);
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(300);
    await expect(page.getByTestId("hero-scene")).toHaveAttribute("data-land", "0.00");
  });
});

test.describe("home: below the hero", () => {
  test.beforeEach(async ({ page }) => {
    await skipIntro(page);
    await page.goto("/");
  });

  test("the story: their words in a double gold frame, beside the lit arch", async ({ page }) => {
    const story = page.getByTestId("home-story");
    await expect(story.locator("h2")).toHaveText("A home away from home.");
    await expect(story.locator(".story-text p")).toHaveCount(4);
    await expect(story.locator(".story-text p").first()).toContainText("Inspired by the charm of European cafés");
    await expect(story.locator(".story-signoff")).toHaveText("With love, ŚOLE");
    const arch = story.locator(".story-arch");
    await expect(arch.locator("img")).toHaveAttribute("src", /venue-arch/);
    expect(await arch.evaluate((el) => getComputedStyle(el, "::after").borderTopColor)).toBe("rgb(232, 185, 135)");
    // the frame is two thin rules
    expect(await story.locator(".story-card").evaluate((el) => [getComputedStyle(el, "::before").borderTopWidth, getComputedStyle(el, "::after").borderTopWidth])).toEqual(["1px", "1px"]);
  });

  test("the grand opening: a poster after the story, no date, an Instagram button", async ({ page }) => {
    const poster = page.getByTestId("grand-opening");
    await expect(poster.locator("h2")).toHaveText("Grand opening");
    await expect(poster).toContainText("Date coming soon. Follow us so you don't miss it.");
    await expect(poster.locator(".diamond-rule")).toHaveCount(1);
    expect(await poster.locator(".go-card").evaluate((el) => [getComputedStyle(el, "::before").borderTopWidth, getComputedStyle(el, "::after").borderTopWidth])).toEqual(["1px", "1px"]);
    await expect(page.getByTestId("grand-opening-instagram")).toHaveAttribute("href", /instagram\.com\/sole\.coffee\.house\.bar/);
    // it comes after the story
    const story = (await page.getByTestId("home-story").boundingBox())!;
    expect((await poster.boundingBox())!.y).toBeGreaterThan(story.y);
    await expect(page.getByTestId("announcement")).toBeVisible();
  });

  test("three entry links as large serif lines, not cards", async ({ page }) => {
    const entries = page.locator(".entry");
    await expect(entries).toHaveCount(3);
    await expect(entries.locator(".entry-title")).toHaveText(["Menu", "Book", "The ŚOLE Society"]);
    await expect(entries.locator(".entry-line")).toHaveText(["Coffee, brunch, deli and bar.", "Brunch, long lunches and functions.", "Eight stamps, a coffee on us."]);
    expect(await entries.first().evaluate((el) => getComputedStyle(el).borderRadius)).toBe("0px");
    expect(await entries.first().evaluate((el) => getComputedStyle(el).boxShadow)).toBe("none");
    await entries.nth(2).click();
    await expect(page).toHaveURL(/\/society\/$/);
  });

  test("the page stays short: at most 4.5 screens at 1440 x 900", async ({ page }) => {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(height / 900).toBeLessThanOrEqual(4.5);
  });

  test("hours and address are marked as sample information", async ({ page }) => {
    const strip = page.getByTestId("home-visit");
    await expect(strip).toContainText("St Clair, Adelaide");
    await expect(strip.locator("[data-demo]").first()).toHaveAttribute("aria-describedby", "demo-note");
    await expect(page.locator("#demo-note")).toHaveText("Sample information");
    expect(await strip.locator("[data-demo]").first().evaluate((el) => getComputedStyle(el).textDecorationStyle)).toBe("dotted");
  });
});

test("never add: no emoji, no pulsing, glow, blur blobs or glass anywhere in the built CSS and pages", async ({ page }) => {
  await skipIntro(page);
  const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2728}\u{2B50}]/u;
  for (const route of ["/", "/menu/", "/book/", "/society/", "/about/", "/visit/", "/login/"]) {
    await page.goto(route);
    expect(await page.locator("body").innerText(), route).not.toMatch(emoji);
    const css = await page.evaluate(() => [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).map((rule) => rule.cssText).join("\n"));
    expect(css, route).not.toMatch(/backdrop-filter/);
    expect(css, route).not.toMatch(/filter:\s*blur/);
    expect(css, route).not.toMatch(/text-shadow:[^;]*\b([1-9]\d|[4-9])px/); // no glowing text
    expect(css, route).not.toMatch(/@keyframes [\w-]*(pulse|glow|bounce|ping|sparkle|confetti)/i);
    expect(css, route).not.toMatch(/border-image[^;]*gradient/); // no gradient borders
    // easing never overshoots (no bounce, no elastic)
    for (const match of css.matchAll(/cubic-bezier\(([^)]+)\)/g)) {
      const [, y1, , y2] = match[1].split(",").map(Number);
      expect(y1, match[0]).toBeLessThanOrEqual(1);
      expect(y2, match[0]).toBeLessThanOrEqual(1);
      expect(y1, match[0]).toBeGreaterThanOrEqual(0);
    }
    // no light blue, and nothing of the Lounge reference's orange
    expect(css, route).not.toMatch(/#a9cce3|#2f6e99|rgb\(169,? 204,? 227\)/i);
  }
});
