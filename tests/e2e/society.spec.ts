import { expect, test } from "@playwright/test";

test.describe("/society: The ŚOLE Society", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/society/");
    await page.getByTestId("add-stamp").waitFor();
  });

  test("the title, the line, and a burgundy card with a gold double rule, eight spots in two rows, and the three steps", async ({ page }) => {
    await expect(page.locator("h1")).toHaveText("The ŚOLE Society.");
    await expect(page.locator(".soc-header .page-sub")).toHaveText("One stamp for every visit. Eight stamps, a coffee on us.");
    const card = page.getByTestId("stamps");
    await expect(card.locator(".soc-spot")).toHaveCount(8);
    await expect(card).toHaveAttribute("data-stamps", "0");
    expect(await card.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(91, 18, 32)");
    expect(await card.evaluate((el) => [getComputedStyle(el, "::before").borderTopColor, getComputedStyle(el, "::after").borderTopWidth])).toEqual(["rgb(176, 141, 87)", "1px"]);
    const rows = await card.locator(".soc-spot").evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size);
    expect(rows).toBe(2);
    // the member name in Cormorant, with the gold foil on the lettering only
    expect(await page.getByTestId("society-holder").evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/cormorant/i);
    expect(await page.getByTestId("society-holder").evaluate((el) => getComputedStyle(el).backgroundClip)).toBe("text");
    await expect(page.getByTestId("society-steps").locator("li")).toHaveText(["1Order", "2Get sealed", "3Eighth one's on us."]);
    await expect(page.getByTestId("society-status")).toHaveText("8 stamps to go.");
    await expect(card.locator('.soc-spot[data-reward] .soc-spot-empty')).toHaveText("On us");
  });

  test("one visit presses one burgundy wax seal with an embossed Ś: a squash and a slight turn", async ({ page }) => {
    await page.getByTestId("add-stamp").click();
    const seal = page.getByTestId("stamp-1");
    await expect(seal).toHaveText("Ś");
    await expect(seal).toHaveCSS("animation-name", "wax-press");
    await expect(seal).toHaveCSS("animation-iteration-count", "1");
    await expect(seal.locator("img")).toHaveAttribute("src", /wax-seal/);
    // the Ś is live SVG, raised out of the wax by a highlight and a shadow
    await expect(seal.locator("svg.wax-letter text")).toHaveText("Ś");
    expect(await seal.locator("svg.wax-letter text").getAttribute("filter")).toMatch(/^url\(#/);
    const turn = parseFloat(await seal.evaluate((el) => getComputedStyle(el).getPropertyValue("--tilt")));
    expect(Math.abs(turn)).toBeLessThanOrEqual(8);
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
    await expect(page.getByTestId("society-status")).toHaveText("7 stamps to go.");
    // once it has landed the press is over: nothing keeps moving
    await expect(seal).not.toHaveClass(/wax--press/, { timeout: 3000 });
    // a second click while it lands does not double-stamp
    await page.getByTestId("add-stamp").dblclick();
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "2");
    await page.getByTestId("undo-stamp").click();
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
    await page.reload();
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
  });

  test("the eighth stamp turns the card into a reward ticket; redeeming starts a fresh card", async ({ page }) => {
    await page.getByTestId("load-seven").click();
    await expect(page.getByTestId("society-status")).toHaveText("1 stamp to go.");
    await expect(page.locator(".soc-spots .wax")).toHaveCount(7);
    await expect(page.getByTestId("ticket")).toHaveCount(0);
    await page.getByTestId("add-stamp").click();
    await expect(page.getByTestId("stamp-8")).toBeVisible();
    const ticket = page.getByTestId("ticket");
    await expect(ticket).toBeVisible({ timeout: 4000 });
    await expect(ticket).toContainText("A coffee on us.");
    await expect(page.getByTestId("society-status")).toHaveText("Your coffee is on us.");
    await expect(page.locator(".soc-stage")).toHaveAttribute("data-turned", "true");
    // a full card stays full
    await expect(page.getByTestId("add-stamp")).toBeDisabled();
    await page.getByTestId("redeem").click();
    await expect(page.getByTestId("redeem-message")).toHaveText("Enjoy. A fresh card is ready.");
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "0");
    await expect(page.getByTestId("redeemed-count")).toHaveText("Coffees redeemed: 1");
    await expect(page.getByTestId("ticket")).toHaveCount(0);
    await page.getByTestId("reset-card").click();
    await expect(page.getByTestId("redeemed-count")).toHaveText("Coffees redeemed: 0");
  });

  test("how it works and the questions; the programme is flagged as a proposal", async ({ page }) => {
    await expect(page.locator(".soc-steps li")).toHaveCount(3);
    await expect(page.getByTestId("faq-item")).toHaveCount(5);
    await page.getByTestId("faq-item").nth(1).locator("summary").click();
    await expect(page.getByTestId("faq-item").nth(1)).toContainText("8 stamps, a coffee on us.");
    await expect(page.locator(".soc-terms")).toContainText("Terms to be confirmed with ŚOLE");
  });

  test("reduced motion: the seal is simply there", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/society/");
    await page.getByTestId("add-stamp").click();
    await expect(page.getByTestId("stamp-1")).toBeVisible();
    expect(await page.getByTestId("stamp-1").evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
    await context.close();
  });
});
