import { expect, test } from "@playwright/test";

test.describe("/society: The ŚOLE Society", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/society/");
    await page.getByTestId("add-stamp").waitFor();
  });

  test("the title with its pill, the line, an ivory punch card with eight cup icons in a row, and how it works in three numbered lines", async ({ page }) => {
    await expect(page.locator("h1")).toHaveText("The ŚOLE Society.");
    await expect(page.locator("h1 .ipill img")).toHaveCount(1);
    await expect(page.locator(".soc-header .page-sub")).toHaveText("One stamp for every visit. Eight stamps, a coffee on us.");
    const card = page.getByTestId("stamps");
    await expect(card.locator(".soc-spot")).toHaveCount(8);
    await expect(card.locator(".soc-spot svg.soc-cup")).toHaveCount(8);
    await expect(card).toHaveAttribute("data-stamps", "0");
    expect(await card.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(251, 246, 238)");
    const rows = await card.locator(".soc-spot").evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size);
    // one row of eight on desktop
    expect(rows).toBe(1);
    expect(await card.locator(".soc-name").evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/oswald/i);
    await expect(page.getByTestId("society-steps").locator("li")).toHaveText(["1Order", "2Get sealed", "3Eighth one's on us."]);
    await expect(page.getByTestId("society-status")).toHaveText("8 stamps to go.");
    await expect(card.locator(".soc-hole")).toHaveCount(0);
  });

  test("one visit punches one hole and its chad drops out; nothing double-punches", async ({ page }) => {
    await page.getByTestId("add-stamp").click();
    const hole = page.getByTestId("stamp-1");
    await expect(hole).toBeVisible();
    await expect(hole).toHaveCSS("animation-name", "soc-punch");
    await expect(hole).toHaveCSS("animation-iteration-count", "1");
    await expect(hole.locator(".soc-chad")).toHaveCSS("animation-name", "soc-chad");
    await expect(hole.locator(".soc-chad svg.soc-cup")).toHaveCount(1);
    // each chad spins its own way as it falls
    expect(Math.abs(parseFloat(await hole.evaluate((el) => getComputedStyle(el).getPropertyValue("--spin"))))).toBeGreaterThan(0);
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
    await expect(page.getByTestId("society-status")).toHaveText("7 stamps to go.");
    // a second click while it lands does not double-punch
    await page.getByTestId("add-stamp").dblclick();
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "2");
    await expect(page.locator(".soc-hole")).toHaveCount(2);
    await page.getByTestId("undo-stamp").click();
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
    await page.reload();
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
    // after a reload the hole is there, with no chad left falling
    await expect(page.getByTestId("stamp-1")).toBeVisible();
    await expect(page.locator(".soc-chad")).toHaveCount(0);
  });

  test("the eighth punch flips the card: Your eighth one's on us; redeeming starts a fresh card", async ({ page }) => {
    await page.getByTestId("load-seven").click();
    await expect(page.getByTestId("society-status")).toHaveText("1 stamp to go.");
    await expect(page.locator(".soc-spots .soc-hole")).toHaveCount(7);
    await expect(page.getByTestId("ticket")).toHaveCount(0);
    await page.getByTestId("add-stamp").click();
    await expect(page.getByTestId("stamp-8")).toBeVisible();
    const ticket = page.getByTestId("ticket");
    await expect(ticket).toBeVisible({ timeout: 4000 });
    await expect(ticket).toContainText("Your eighth one’s on us.");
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

  test("reduced motion: the hole is simply there", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/society/");
    await page.getByTestId("add-stamp").click();
    await expect(page.getByTestId("stamp-1")).toBeVisible();
    expect(await page.getByTestId("stamp-1").evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
    await context.close();
  });
});
