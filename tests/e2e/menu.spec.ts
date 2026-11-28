import { type Page, expect, test } from "@playwright/test";

const ready = (page: Page) => page.locator('[data-testid="menu-explorer"][data-ready]').waitFor();

test.describe("/menu", () => {
  test("kicker, the condensed COFFEE TO COCKTAILS with the beans and focaccia pills, and the sample-menu note, word for word", async ({ page }) => {
    await page.goto("/menu/");
    const h1 = page.locator("h1");
    await expect(h1).toHaveText("COFFEE to COCKTAILS");
    expect(await h1.evaluate((el) => [getComputedStyle(el).fontFamily, getComputedStyle(el).textTransform])).toEqual([expect.stringMatching(/oswald/i), "uppercase"]);
    await expect(h1.locator(".ipill img")).toHaveCount(2);
    await expect(h1.locator(".ipill img").nth(0)).toHaveAttribute("src", /pill-beans/);
    await expect(h1.locator(".ipill img").nth(1)).toHaveAttribute("src", /pill-focaccia/);
    await expect(page.locator(".split-head .label")).toHaveText("THE MENU");
    await expect(page.getByTestId("menu-demo-note")).toHaveText("Sample menu — our full menu is coming soon.");
    // there is no delivery link yet, so no "Order online" button
    await expect(page.getByTestId("order-link")).toHaveCount(0);
  });

  test("sticky condensed tabs Coffee · Brunch · Deli · Açaí · Bar with a sand underline; a tab scrolls to its group", async ({ page }) => {
    await page.goto("/menu/");
    await ready(page);
    await expect(page.getByTestId("menu-tabs").locator(".mtab")).toHaveText(["All", "Coffee", "Brunch", "Deli", "Açaí", "Bar"]);
    expect(await page.getByTestId("menu-toolbar").evaluate((el) => getComputedStyle(el).position)).toBe("sticky");
    expect(await page.getByTestId("tab-bar").evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/oswald/i);
    await expect(page.locator(".mgroup")).toHaveCount(5);
    await page.getByTestId("tab-bar").click();
    await expect(page.locator("#bar")).toBeInViewport();
    await expect(page.getByTestId("tab-bar")).toHaveAttribute("aria-current", "true");
    await expect(page.getByTestId("menu-toolbar")).toBeInViewport();
    // the underline is sand, 3px
    expect(await page.getByTestId("tab-bar").evaluate((el) => [getComputedStyle(el, "::after").backgroundColor, getComputedStyle(el, "::after").height])).toEqual(["rgb(217, 181, 122)", "3px"]);
    // Little Treats sit under Deli, with their own small heading
    await expect(page.locator("#deli .tile")).toHaveCount(10);
    await expect(page.locator("#deli .tiles-sub")).toHaveText("Little Treats");
    await expect(page.getByTestId("menu-count")).toHaveText("30 items");
  });

  test("the hero's links land on their group: /menu/#deli", async ({ page }) => {
    await page.goto("/menu/#deli");
    await ready(page);
    await expect(page.locator("#deli-title")).toBeInViewport();
    await expect(page.getByTestId("tab-deli")).toHaveAttribute("aria-current", "true");
  });

  test("the cards: photo niches or typographic ivory cards; name, description, price and + Add on each; hover lifts 4px and pops a category sticker", async ({ page }) => {
    await page.goto("/menu/");
    await ready(page);
    const tiles = page.locator(".mlist .tile");
    await expect(tiles).toHaveCount(30);
    await expect(page.locator('.mlist .tile[data-photo="true"]')).toHaveCount(12);
    // on the cream page, not a burgundy wall
    expect(await page.locator(".mlist").evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    // four to a row on desktop
    const tops = await page.locator("#coffee .tile").evaluateAll((els) => els.slice(0, 5).map((el) => Math.round(el.getBoundingClientRect().top)));
    expect(new Set(tops.slice(0, 4)).size).toBe(1);
    expect(tops[4]).toBeGreaterThan(tops[0]);
    // every card has its name, description, price and + Add
    for (const tile of await tiles.all()) {
      await expect(tile.locator(".tile-name")).not.toBeEmpty();
      await expect(tile.locator(".tile-desc")).not.toBeEmpty();
      await expect(tile.locator(".tile-price")).toHaveText(/^\$\d+\.\d{2}$/);
      await expect(tile.locator(".tile-add")).toHaveText("Add");
    }
    const cappuccino = page.locator('[data-item="coffee--cappuccino"]');
    await expect(cappuccino.locator(".nt-arch img")).toHaveAttribute("src", /niche-cappuccino-tile/);
    // a typographic card: the condensed name on ivory, the price beneath
    const flat = page.locator('[data-item="coffee--flat-white"] .nt-arch--type');
    expect(await flat.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(246, 240, 230)");
    await expect(flat.locator(".nt-type-name")).toHaveText("Flat White");
    await expect(flat.locator(".nt-type-price")).toHaveText("$5.50");
    expect(await flat.locator(".nt-type-name").evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/oswald/i);
    // each category has its own sticker, hidden until hover
    await expect(cappuccino.locator(".tile-sticker img")).toHaveAttribute("src", /sticker-moka/);
    await expect(page.locator('[data-item="bar--aperol-spritz"] .tile-sticker img')).toHaveAttribute("src", /sticker-spritz/);
    const scale = () => cappuccino.locator(".tile-sticker").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    expect(await scale()).toBeLessThan(0.5);
    await cappuccino.locator(".tile-arch-btn").hover();
    await expect.poll(() => cappuccino.locator(".nt-arch").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42)).toBe(-4);
    await expect.poll(async () => Math.hypot(...(await cappuccino.locator(".tile-sticker").evaluate((el) => { const m = new DOMMatrix(getComputedStyle(el).transform); return [m.a, m.b]; })))).toBeCloseTo(1, 2);
    // nothing says "photo coming soon", and no auto badges
    await expect(page.locator(".mapp")).not.toContainText(/coming soon|new|popular/i);
  });

  test("a click zooms the arch into the drawer (FLIP)", async ({ page }) => {
    await page.goto("/menu/");
    await ready(page);
    const tile = page.locator('[data-item="coffee--cappuccino"] .nt-arch');
    await tile.scrollIntoViewIfNeeded();
    const from = (await tile.boundingBox())!;
    await page.getByTestId("open-coffee--cappuccino").click();
    const arch = page.getByTestId("item-sheet").locator(".isheet-photo");
    // it starts where the tile was, scaled to it, then settles
    const start = await arch.evaluate((el) => el.style.transform);
    expect(start === "none" || start.startsWith("translate")).toBe(true);
    await expect.poll(() => arch.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
    const to = (await arch.boundingBox())!;
    expect(to.width).toBeGreaterThan(from.width * 0.9);
  });

  test("search and sort, mirrored in the URL", async ({ page }) => {
    await page.goto("/menu/");
    await ready(page);
    await page.getByTestId("menu-search").fill("focaccia");
    await expect(page.getByTestId("menu-flat").locator(".tile")).toHaveCount(2);
    await expect(page.getByTestId("menu-count")).toHaveText("2 results");
    await expect(page).toHaveURL(/q=focaccia/);
    await expect(page.locator(".tile-hit").first()).toHaveText(/focaccia/i);
    await page.getByTestId("menu-search").fill("zzz");
    await expect(page.getByTestId("menu-empty")).toContainText("Nothing on the menu matches");
    await page.getByTestId("clear-search").click();
    await expect(page.locator(".mgroup")).toHaveCount(5);

    await page.getByTestId("menu-sort").selectOption("price-asc");
    const prices = await page.getByTestId("menu-flat").locator(".tile").evaluateAll((els) => els.map((el) => Number((el as HTMLElement).dataset.price)));
    expect(prices).toHaveLength(30);
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);
    await expect(page).toHaveURL(/sort=price-asc/);
    // with a flat list a tab filters instead of scrolling
    await page.getByTestId("tab-acai").click();
    await expect(page.getByTestId("menu-flat").locator(".tile")).toHaveCount(3);
    await page.goto("/menu/?q=spritz&sort=price-desc");
    await ready(page);
    await expect(page.getByTestId("menu-flat").locator(".tile-name")).toHaveText(["Aperol Spritz", "Limoncello Spritz"]);
  });

  test("the item drawer: quantity, Add to order, Esc, and a deep link", async ({ page }) => {
    await page.goto("/menu/");
    await ready(page);
    await page.getByTestId("open-brunch--eggs-on-toast").click();
    const sheet = page.getByTestId("item-sheet");
    await expect(sheet).toBeVisible();
    await expect(page).toHaveURL(/item=brunch--eggs-on-toast/);
    await expect(sheet.locator("h2")).toHaveText("Eggs on Toast");
    await expect(sheet.locator(".isheet-photo img")).toHaveAttribute("src", /niche-eggs-on-toast-tile/);
    await page.getByTestId("item-qty-plus").click();
    await expect(page.getByTestId("item-add")).toHaveText("Add to order · $38.00");
    await page.getByTestId("item-add").click();
    await expect(sheet).toBeHidden();
    await expect(page.getByTestId("cart-count")).toHaveText("2");
    // an item without a photo shows its typographic niche in the drawer
    await page.getByTestId("open-deli--cannoli").evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.getByTestId("open-deli--cannoli").click();
    await expect(sheet.locator(".nt-type-name")).toHaveText("Cannoli");
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await page.goto("/menu/?item=bar--aperol-spritz");
    await expect(page.getByTestId("item-sheet").locator("h2")).toHaveText("Aperol Spritz");
  });

  test("Hosting something? goes to functions; the page ends on the demo note", async ({ page }) => {
    await page.goto("/menu/");
    const host = page.getByTestId("menu-functions");
    await expect(host).toContainText("Hosting something?");
    await expect(host).toContainText("Functions & catering");
    await expect(host).toHaveAttribute("href", "/book/?type=function");
    await expect(page.locator(".mnote")).toContainText("Sample menu — our full menu is coming soon.");
  });

  test("phones: two tiles a row, the drawer is a bottom sheet, the tabs scroll sideways", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/menu/");
    await ready(page);
    const boxes = await page.locator("#coffee .tile").evaluateAll((els) => els.slice(0, 3).map((el) => el.getBoundingClientRect().toJSON()));
    expect(boxes[0].top).toBe(boxes[1].top);
    expect(boxes[2].top).toBeGreaterThan(boxes[0].top);
    await page.getByTestId("open-coffee--espresso").click();
    // once it has slid up it sits against the bottom edge, full width
    await expect.poll(async () => Math.round(((await page.locator(".isheet-panel").boundingBox())!.y + (await page.locator(".isheet-panel").boundingBox())!.height))).toBe(812);
    expect(Math.round((await page.locator(".isheet-panel").boundingBox())!.width)).toBe(375);
  });
});

test.describe("cart", () => {
  test("add, change quantities, total in whole cents, remove; the cart says no payment is taken", async ({ page }) => {
    await page.goto("/menu/");
    await ready(page);
    await page.locator('[data-add="coffee--cappuccino"]').click();
    await page.locator('[data-add="coffee--cappuccino"]').click();
    await page.locator('[data-add="deli--mortadella-focaccia"]').click();
    await expect(page.getByTestId("cart-count")).toHaveText("3");
    await expect(page.getByTestId("cart-fab")).toContainText("3 items");
    // the top bar slid away while scrolling down; it is back at the top
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByTestId("cart-button").click();
    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("cart-demo-note")).toHaveText("Demo — no payment is taken");
    await expect(page.getByTestId("cart-total")).toHaveText("$28.00");
    await page.getByTestId("qty-plus-deli--mortadella-focaccia").click();
    await expect(page.getByTestId("cart-total")).toHaveText("$45.00");
    await page.getByTestId("qty-minus-coffee--cappuccino").click();
    await expect(page.getByTestId("qty-coffee--cappuccino")).toHaveText("1");
    await page.getByTestId("remove-coffee--cappuccino").click();
    await expect(page.getByTestId("cart-line-coffee--cappuccino")).toHaveCount(0);
    await expect(page.getByTestId("cart-total")).toHaveText("$34.00");
    // an ivory slide-over with a gold hairline
    expect(await page.locator(".drawer-panel").evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).borderLeftColor])).toEqual(["rgb(246, 240, 230)", "rgb(176, 141, 87)"]);
    // it survives a reload (this browser only)
    await page.reload();
    await expect(page.getByTestId("cart-count")).toHaveText("2");
    await page.getByTestId("cart-button").click();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
  });

  test("a demo order clears the cart and adds one stamp to the Society card", async ({ page }) => {
    await page.goto("/menu/");
    await ready(page);
    await page.locator('[data-add="coffee--flat-white"]').click();
    await page.getByTestId("cart-fab").click();
    await page.getByTestId("place-order").click();
    await expect(page.getByTestId("order-placed")).toContainText("your Society card now has 1 of 8");
    await expect(page.getByTestId("order-placed")).toContainText("nothing was charged");
    await page.getByTestId("order-placed").getByRole("link", { name: "See your card" }).click();
    await expect(page).toHaveURL(/\/society\/$/);
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
    await expect(page.getByTestId("stamp-1")).toBeVisible();
  });
});
