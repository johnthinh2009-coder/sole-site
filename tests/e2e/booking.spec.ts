import { type Page, expect, test } from "@playwright/test";
import { THURSDAY_1015, signUp } from "./helpers";

const ready = (page: Page, kind: string) => page.locator(`[data-testid=${kind}-form][data-ready]`).waitFor();

test.describe("/book: Table · Function · Catering", () => {
  test("three tabs, deep-linkable with ?type=", async ({ page }) => {
    await page.goto("/book/");
    await expect(page.getByTestId("book-tabs").getByRole("tab")).toHaveText(["Table", "Function", "Catering"]);
    await expect(page.getByTestId("book-tab-table")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("h1")).toHaveText("Save us a seat.");

    await page.getByTestId("book-tab-function").click();
    await expect(page).toHaveURL(/\?type=function$/);
    await expect(page.locator("h1")).toHaveText("Host it at ŚOLE.");
    await page.getByTestId("book-tab-catering").click();
    await expect(page).toHaveURL(/\?type=catering$/);
    await expect(page.locator("h1")).toHaveText("Focaccia, by the tray.");
    await page.getByTestId("book-tab-table").click();
    await expect(page).toHaveURL(/\/book\/$/);

    for (const [type, title] of [
      ["function", "Host it at ŚOLE."],
      ["catering", "Focaccia, by the tray."],
      ["table", "Save us a seat."],
    ] as const) {
      await page.goto(`/book/?type=${type}`);
      await expect(page.getByTestId(`book-tab-${type}`)).toHaveAttribute("aria-selected", "true");
      await expect(page.locator("h1")).toHaveText(title);
    }
  });

  test("table: the marble table sets itself, and the reservation card mirrors the inputs in a double gold frame", async ({ page }) => {
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/");
    await ready(page, "booking");
    const scene = page.getByTestId("table-scene");
    const settings = scene.locator('[data-setting][data-on="true"]');
    await expect(settings).toHaveCount(2);
    await expect(scene).toHaveAttribute("data-layout", "round");
    // the top is the marble from the demo photos
    expect(await scene.evaluate((el) => getComputedStyle(el).getPropertyValue("--marble"))).toMatch(/scene-marble/);
    for (let i = 0; i < 3; i++) await page.getByTestId("guests-plus").click();
    await expect(page.getByTestId("guests-value")).toHaveText("5 guests");
    await expect(settings).toHaveCount(5);
    await expect(scene).toHaveAttribute("data-layout", "long");
    // the settings are different real cut-outs, turned only a little
    const sources = await settings.locator("img").evaluateAll((imgs) => new Set(imgs.map((img) => (img as HTMLImageElement).getAttribute("src"))).size);
    expect(sources).toBeGreaterThanOrEqual(4);
    const turns = await settings.evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).getPropertyValue("--turn"))));
    expect(turns.every((turn) => Math.abs(turn) <= 8)).toBe(true);
    for (let i = 0; i < 7; i++) await page.getByTestId("guests-plus").click();
    await expect(page.getByTestId("guests-value")).toHaveText("12 guests");
    await expect(page.getByTestId("guests-plus")).toBeDisabled();
    await expect(scene).toHaveAttribute("data-layout", "double");
    await expect(settings).toHaveCount(12);

    // the card
    const card = page.getByTestId("tent-card");
    await expect(page.getByTestId("tent-name")).toHaveText("Your name");
    await page.getByTestId("token-name").fill("Ada Lovell");
    await expect(page.getByTestId("tent-name")).toHaveText("Ada Lovell");
    await page.getByTestId("token-date").click();
    await page.locator('[data-day="2026-11-28"]').click();
    await page.locator('[data-slot="10:00"]').click();
    await expect(page.getByTestId("tent-when")).toHaveText("Sat 28 Nov · 10:00am");
    await page.getByLabel(/Anything we should know/).fill("High chair, please");
    await expect(page.getByTestId("table-note")).toHaveText("High chair, please");
    expect(await card.locator(".rcard-front").evaluate((el) => [getComputedStyle(el, "::before").borderTopStyle, getComputedStyle(el, "::after").borderTopStyle])).toEqual(["solid", "solid"]);
  });

  test("table: errors, then a request that is saved in this browser, with a calendar file", async ({ page }) => {
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/");
    await ready(page, "booking");
    await page.getByTestId("booking-submit").click();
    await expect(page.getByTestId("token-date")).toBeFocused();
    for (const field of ["date", "time", "name", "phone"]) await expect(page.getByTestId(`error-${field}`)).toBeVisible();
    // today's earlier times are struck out
    await page.getByTestId("token-date").click();
    await page.locator('[data-day="2026-11-26"]').click();
    await expect(page.locator('[data-slot="09:30"]')).toBeDisabled();
    await expect(page.getByTestId("slots-afternoon")).toBeVisible();
    await page.locator('[data-slot="12:30"]').click();
    await page.getByTestId("token-name").fill("Ada Lovell");
    await page.getByLabel("Phone").fill("0412 345 678");
    await page.getByTestId("booking-submit").click();

    const done = page.getByTestId("booking-confirmation");
    await expect(done).toContainText("A table for 2 guests on Thu 26 Nov at 12:30pm, under the name Ada Lovell.");
    await expect(done).toContainText("Request received, Ada.");
    await expect(done).toContainText("was not sent to the café");
    await expect(page.getByTestId("tent-card")).toHaveAttribute("data-flipped", "true");
    await expect(page.getByTestId("tent-seal")).toHaveText("Ś");
    expect(await page.getByTestId("booking-ics").getAttribute("href")).toContain("BEGIN%3AVCALENDAR");
    await expect(page.getByTestId("booking-ics")).toHaveAttribute("download", "sole-table.ics");
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("sole.bookings.v1") ?? "[]"));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ name: "Ada Lovell", phone: "0412345678", date: "2026-11-26", time: "12:30", guests: 2 });
    expect(saved[0].reference).toMatch(/^SO-/);
    // no network request carried it anywhere: there is no backend
    await page.getByTestId("booking-change").click();
    await expect(page.getByTestId("booking-form")).toBeVisible();
  });

  test("function: settings follow the guest count (10–40, at most 12 drawn, then +N more); packages are priced from the menu", async ({ page }) => {
    await page.goto("/book/?type=function");
    await ready(page, "function");
    const settings = page.locator('[data-testid=function-scene] [data-setting][data-on="true"]');
    await expect(page.getByTestId("people-value")).toHaveText("20 guests");
    await expect(settings).toHaveCount(12);
    await expect(page.getByTestId("function-more")).toHaveText("+8 more");
    const sources = await settings.locator("img").evaluateAll((imgs) => new Set(imgs.map((i) => (i as HTMLImageElement).getAttribute("src"))).size);
    expect(sources).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < 10; i++) await page.getByTestId("people-minus").click();
    await expect(page.getByTestId("people-value")).toHaveText("10 guests");
    await expect(page.getByTestId("people-minus")).toBeDisabled();
    await expect(settings).toHaveCount(10);
    await expect(page.getByTestId("function-more")).toHaveCount(0);
    await page.getByTestId("people-plus").click();
    await expect(settings).toHaveCount(11);
    await expect(page.getByTestId("token-occasion").locator("option")).toHaveText(["birthday", "baby shower", "work event", "long lunch", "other"]);
    await page.getByTestId("token-package").selectOption("long-lunch");
    await expect(page.getByTestId("package-detail")).toContainText("Long Lunch");
    await expect(page.getByTestId("package-detail")).toContainText("from $26.50 pp");
    await expect(page.getByTestId("package-detail")).toContainText("Mortadella Focaccia");
    await expect(page.getByTestId("function-form")).toContainText("Demo pricing");
  });

  test("a function quote request is stored and shows in My bookings", async ({ page }) => {
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/?type=function");
    await ready(page, "function");
    // empty submit: the first missing token takes the focus
    await page.getByTestId("enquiry-submit").click();
    await expect(page.getByTestId("token-date")).toBeFocused();
    await expect(page.getByTestId("error-date")).toBeVisible();

    await page.getByTestId("token-occasion").selectOption("baby shower");
    await page.getByTestId("token-date").click();
    await page.locator('[data-day="2026-11-29"]').click();
    await page.locator('[data-slot="11:00"]').click();
    await page.getByLabel("Phone").fill("0412 345 678");
    await page.getByLabel(/Notes/).fill("Two vegetarian, budget around $600");
    await page.getByTestId("enquiry-submit").click();

    const sent = page.getByTestId("enquiry-sent");
    await expect(sent).toContainText("Thanks — we’ll call you within 24 hours with a quote.");
    await expect(sent).toContainText("Baby shower for 20 guests, Brunch Table package");
    await expect(sent).not.toContainText(/confirmed/i);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("sole.enquiries.v1") ?? "[]"));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ kind: "function", people: 20, date: "2026-11-29", time: "11:00", phone: "0412 345 678", details: { occasion: "baby shower", package: "Brunch Table" } });

    // signed in, it is listed under My bookings
    await signUp(page);
    await page.goto("/account/#bookings");
    await expect(page.getByTestId("my-booking")).toHaveCount(1);
    await expect(page.getByTestId("my-booking")).toContainText("Function quote");
    await expect(page.getByTestId("my-booking")).toContainText("Baby shower for 20 guests");
  });

  test("catering: a wooden board, focaccia first, food only; it fills as platters are added", async ({ page }) => {
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/?type=catering");
    await ready(page, "catering");
    const scene = page.getByTestId("platter-scene");
    const dishes = scene.locator('[data-dish][data-on="true"]');
    expect(await scene.locator(".fxs-board").evaluate((el) => getComputedStyle(el).getPropertyValue("--board"))).toMatch(/scene-board/);
    // the first pieces on the board are focaccia
    const first = await dishes.locator("img").evaluateAll((imgs) => imgs.slice(0, 3).map((i) => (i as HTMLImageElement).getAttribute("src") ?? ""));
    expect(first.every((src) => /food-focaccia/.test(src))).toBe(true);
    const before = await dishes.count();
    await page.getByTestId("platter-plus-treats").click();
    await page.getByTestId("platter-plus-treats").click();
    await expect.poll(() => dishes.count()).toBeGreaterThan(before);
    // food only: no drinks or cups on the board; nothing is turned more than 8 degrees
    const srcs = await scene.locator("[data-dish] img").evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).getAttribute("src") ?? ""));
    expect(srcs.some((src) => /latte|spritz|cappuccino|cup/.test(src))).toBe(false);
    const turns = await scene.locator("[data-dish]").evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).getPropertyValue("--turn"))));
    expect(turns.every((turn) => Math.abs(turn) <= 8)).toBe(true);
    expect(await scene.locator("[data-dish]").count()).toBeLessThanOrEqual(9);

    await page.getByTestId("platter-minus-treats").click();
    await page.getByTestId("platter-minus-treats").click();
    for (let i = 0; i < 10; i++) await page.getByTestId("people-plus").click();
    await expect(page.getByTestId("people-value")).toHaveText("30 people");
    for (let i = 0; i < 20; i++) await page.getByTestId("people-minus").click();
    await expect(page.getByTestId("people-value")).toHaveText("10 people");
    await expect(page.getByTestId("people-minus")).toBeDisabled();
    await expect(page.getByTestId("platter-qty-focaccia")).toHaveText("2");
    await expect(page.getByTestId("platter-list")).toContainText("Focaccia Tray");
    await expect(page.getByTestId("platter-list")).toContainText("from $16 pp");
    await expect(page.getByTestId("catering-form")).toContainText("Demo pricing");

    await page.getByTestId("token-method").selectOption("delivery");
    await page.getByTestId("token-date").click();
    await page.locator('[data-day="2026-11-30"]').click();
    await page.locator('[data-slot="12:00"]').click();
    await page.getByLabel("Phone").fill("0412345678");
    await page.getByTestId("enquiry-submit").click();
    await expect(page.getByTestId("enquiry-sent")).toContainText("Platters for 10 people, delivery");
    await expect(page.getByTestId("enquiry-sent")).toContainText("Thanks — we’ll call you within 24 hours with a quote.");
  });

  test("phones: the day picker opens as a bottom sheet", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/");
    await ready(page, "booking");
    await page.getByTestId("token-date").click();
    await expect.poll(async () => {
      const panel = (await page.locator(".bk-tray-panel").boundingBox())!;
      return Math.round(panel.y + panel.height);
    }).toBe(812);
    await expect(page.getByTestId("day-chips").locator("button")).toHaveCount(14);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("picker-date")).toHaveCount(0);
  });
});
