import { type Page, expect, test } from "@playwright/test";

const ready = (page: Page) => page.locator('[data-testid="menu-explorer"][data-ready]').waitFor();

test.describe("/menu", () => {
  test("title, sub and the sample-menu note, word for word", async ({ page }) => {
    await page.goto("/menu/");
    await expect(page.locator("h1")).toHaveText("The menu.");
    await expect(page.locator(".mhead-sub")).toHaveText("Coffee · Brunch · Deli · Bar");
    await expect(page.getByTestId("menu-demo-note")).toHaveText("Sample menu — our full menu is coming soon.");
    // there is no delivery link yet, so no "Order online" button
    await expect(page.getByTestId("order-link")).toHaveCount(0);
  });

  test("sticky tabs Coffee · Brunch · Deli · Bar · Açaí; a tab scrolls to its group", async ({ page }) => {
    await page.goto("/menu/");
    await ready(page);
    await expect(page.getByTestId("menu-tabs").locator(".mtab")).toHaveText(["All", "Coffee", "Brunch", "Deli", "Bar", "Açaí"]);
    expect(await page.getByTestId("menu-toolbar").evaluate((el) => getComputedStyle(el).position)).toBe("sticky");
    await expect(page.locator(".mgroup")).toHaveCount(5);
    await page.getByTestId("tab-bar").click();
    await expect(page.locator("#bar")).toBeInViewport();
    await expect(page.getByTestId("tab-bar")).toHaveAttribute("aria-current", "true");
    await expect(page.getByTestId("menu-toolbar")).toBeInViewport();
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

  test("tiles: photo tiles show the photo in the arch; the rest are designed typographic tiles in the category colour", async ({ page }) => {
    await page.goto("/menu/");
    await ready(page);
    const tiles = page.locator(".mlist .tile");
    await expect(tiles).toHaveCount(30);
    await expect(page.locator('.mlist .tile[data-photo="true"]')).toHaveCount(6);
    // every tile has a picture area, a name, a description, a price and Add
    for (const part of [".tpanel", ".tile-name", ".tile-desc", ".tile-price", ".add-text"]) await expect(tiles.locator(part)).toHaveCount(30);
    // the typographic tile: the name in large Cormorant with a diamond, in an arch, in its category colour
    const espresso = page.locator('[data-item="coffee--espresso"] .tpanel');
    await expect(espresso).toHaveAttribute("data-kind", "type");
    await expect(espresso.locator(".tpanel-name")).toHaveText("Espresso");
    await expect(espresso.locator(".diamond")).toHaveCount(1);
    expect(await espresso.locator(".tpanel-name").evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/cormorant/i);
    expect(parseFloat(await espresso.locator(".tpanel-name").evaluate((el) => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(21);
    expect(await espresso.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).not.toBe("0px");
    const colours: Record<string, string> = {
      "coffee--espresso": "rgb(236, 226, 208)",
      "brunch--smashed-avocado": "rgb(200, 162, 122)",
      "deli--mezze-board": "rgb(132, 100, 58)",
      "bar--espresso-martini": "rgb(91, 18, 32)",
      "acai--berry-bliss-smoothie": "rgb(59, 30, 63)",
    };
    for (const [id, colour] of Object.entries(colours)) {
      expect(await page.locator(`[data-item="${id}"] .tpanel`).evaluate((el) => getComputedStyle(el).backgroundColor), id).toBe(colour);
    }
    // nothing says "photo coming soon", and no auto badges
    await expect(page.locator(".mapp")).not.toContainText(/coming soon|new|popular/i);
    // a photo tile: the same arch, with the photo inside
    const cappuccino = page.locator('[data-item="coffee--cappuccino"] .tpanel');
    await expect(cappuccino).toHaveAttribute("data-kind", "photo");
    await expect(cappuccino.locator("img")).toHaveAttribute("src", /demo-cappuccino-tile/);
  });

  test("the four signatures open the page on the burgundy wall, in lit arches", async ({ page }) => {
    await page.goto("/menu/");
    await ready(page);
    const cards = page.getByTestId("signatures").locator(".msig-card");
    await expect(cards.locator(".msig-name")).toHaveText(["Eggs on Toast", "Mezze Board", "Smashed Avocado", "Cappuccino"]);
    expect(await page.locator(".msig").evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(91, 18, 32)");
    expect(await cards.first().locator(".tpanel").evaluate((el) => getComputedStyle(el, "::after").borderTopColor)).toBe("rgb(232, 185, 135)");
    const sig = (await page.locator(".msig").boundingBox())!;
    const tool = (await page.getByTestId("menu-toolbar").boundingBox())!;
    expect(sig.y).toBeLessThan(tool.y);
    await cards.nth(1).click();
    await expect(page.getByTestId("item-sheet")).toContainText("Mezze Board");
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
    await expect(sheet.locator(".isheet-photo img")).toHaveAttribute("src", /demo-eggs-toast/);
    await page.getByTestId("item-qty-plus").click();
    await expect(page.getByTestId("item-add")).toHaveText("Add to order · $38.00");
    await page.getByTestId("item-add").click();
    await expect(sheet).toBeHidden();
    await expect(page.getByTestId("cart-count")).toHaveText("2");
    // an item without a photo shows its arch poster in the drawer
    await page.getByTestId("open-deli--cannoli").click();
    await expect(sheet.locator('.tpanel[data-kind="type"] .tpanel-name')).toHaveText("Cannoli");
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
    await page.getByTestId("cart-button").click();
    await page.getByTestId("place-order").click();
    await expect(page.getByTestId("order-placed")).toContainText("your Society card now has 1 of 8");
    await expect(page.getByTestId("order-placed")).toContainText("nothing was charged");
    await page.getByTestId("order-placed").getByRole("link", { name: "See your card" }).click();
    await expect(page).toHaveURL(/\/society\/$/);
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
    await expect(page.getByTestId("stamp-1")).toBeVisible();
  });
});
