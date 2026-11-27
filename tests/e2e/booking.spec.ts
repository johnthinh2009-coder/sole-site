import { type Page, expect, test } from "@playwright/test";
import { THURSDAY_1015, signUp } from "./helpers";

const ready = (page: Page, kind: string) => page.locator(`[data-testid=${kind}-form][data-ready]`).waitFor();

test.describe("/book: the reservation card", () => {
  test("Table · Function · Catering as small caps on the card; switching turns the card; deep-linkable with ?type=", async ({ page }) => {
    await page.goto("/book/", { waitUntil: "networkidle" });
    const card = page.getByTestId("book-card");
    await expect(page.getByTestId("book-tabs").getByRole("tab")).toHaveText(["Table", "Function", "Catering"]);
    await expect(page.getByTestId("book-tab-table")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("h1")).toHaveText("Save us a seat.");

    await card.evaluate((el) => {
      const seen: string[] = [];
      (window as unknown as { turns: string[] }).turns = seen;
      new MutationObserver(() => seen.push((el as HTMLElement).dataset.turn ?? "")).observe(el, { attributes: true, attributeFilter: ["data-turn"] });
    });
    await page.getByTestId("book-tab-function").click();
    // the card turns edge-on about its upright axis, then the other face comes round
    await expect.poll(() => page.evaluate(() => (window as unknown as { turns: string[] }).turns)).toEqual(["out", "in", ""]);
    await expect(page).toHaveURL(/\?type=function$/);
    await expect(page.locator("h1")).toHaveText("Host it at ŚOLE.");
    await expect(card).not.toHaveAttribute("data-turn", /.+/);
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

  test("an ivory poster card on the burgundy plaster under the pendants: double gold frame, ◆ divider, centred serif title, underline-only lines", async ({ page }) => {
    await page.goto("/book/");
    await ready(page, "booking");
    const card = page.getByTestId("book-card");
    expect(await card.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(246, 240, 230)");
    expect(await card.evaluate((el) => [getComputedStyle(el, "::before").borderTopWidth, getComputedStyle(el, "::after").borderTopWidth])).toEqual(["1px", "1px"]);
    expect(await page.locator(".rv").evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(91, 18, 32)");
    await expect(page.locator(".rv-pendants .pendant")).toHaveCount(3);
    // the double frame at full contrast, a soft drop shadow
    expect(await card.evaluate((el) => getComputedStyle(el, "::before").borderTopColor)).toBe("rgb(132, 100, 58)");
    expect(await card.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe("none");
    await expect(card.locator(".rv-head .diamond-rule")).toHaveCount(1);
    expect(await page.locator("h1").evaluate((el) => getComputedStyle(el).textAlign)).toBe("center");
    // no fill-in sentence, no table scene: lines on a card
    await expect(page.locator(".bk-sentence, [data-testid=table-scene], .tscene")).toHaveCount(0);
    const line = page.locator(".rv-write").first();
    expect(await line.evaluate((el) => [getComputedStyle(el).borderTopWidth, getComputedStyle(el).borderBottomWidth])).toEqual(["0px", "1px"]);
  });

  test("typed words are written in gold ink when you leave the line", async ({ page }) => {
    await page.goto("/book/");
    await ready(page, "booking");
    const name = page.getByTestId("token-name");
    await name.fill("Ada Lovell");
    // while writing: pencil grey, the ink copy hidden
    expect(await name.evaluate((el) => getComputedStyle(el).color)).not.toBe("rgba(0, 0, 0, 0)");
    await page.getByLabel("Phone").focus();
    const ink = page.locator(".rv-write:has([data-testid=token-name]) .rv-ink");
    await expect(ink).toHaveText("Ada Lovell");
    await expect(ink).toHaveAttribute("data-reveal", "true");
    expect(await ink.evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).fontStyle])).toEqual(["rgb(132, 100, 58)", "italic"]);
    expect(await ink.evaluate((el) => getComputedStyle(el, "::after").animationName)).toBe("ink-reveal");
    expect(await name.evaluate((el) => getComputedStyle(el).color)).toBe("rgba(0, 0, 0, 0)");
  });

  test("table: errors, then a request saved in this browser; the card folds and a wax seal is pressed onto the fold", async ({ page }) => {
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
    await expect(page.getByTestId("token-time")).toHaveText("12:30pm");
    await page.getByTestId("guests-plus").click();
    await expect(page.getByTestId("guests-value")).toHaveText("3 guests");
    await page.getByTestId("token-name").fill("Ada Lovell");
    await page.getByLabel("Phone").fill("0412 345 678");
    await page.getByTestId("booking-submit").click();

    const done = page.getByTestId("booking-confirmation");
    await expect(done.locator(".rv-letter-flap")).toHaveCSS("animation-name", "letter-fold");
    await expect(page.getByTestId("book-seal")).toBeVisible();
    await expect(page.getByTestId("book-seal")).toHaveText("Ś");
    await expect(page.getByTestId("book-seal")).toHaveCSS("animation-name", "wax-press");
    await expect(page.getByTestId("book-seal").locator("img")).toHaveAttribute("src", /wax-seal/);
    await expect(done).toHaveAttribute("data-phase", "done");
    await expect(page.getByTestId("sealed-message")).toHaveText("Requested. We'll confirm by email.");
    await expect(done).toContainText("A table for 3 guests on Thu 26 Nov at 12:30pm, under the name Ada Lovell.");
    await expect(done).toContainText("Request received, Ada.");
    await expect(done).toContainText("was not sent to the café");
    expect(await page.getByTestId("booking-ics").getAttribute("href")).toContain("BEGIN%3AVCALENDAR");
    await expect(page.getByTestId("booking-ics")).toHaveAttribute("download", "sole-table.ics");
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("sole.bookings.v1") ?? "[]"));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ name: "Ada Lovell", phone: "0412345678", date: "2026-11-26", time: "12:30", guests: 3 });
    expect(saved[0].reference).toMatch(/^SO-/);
    await page.getByTestId("booking-change").click();
    await expect(page.getByTestId("booking-form")).toBeVisible();
  });

  test("function: guests 10–40, packages priced from the menu", async ({ page }) => {
    await page.goto("/book/?type=function");
    await ready(page, "function");
    await expect(page.getByTestId("people-value")).toHaveText("20 guests");
    for (let i = 0; i < 10; i++) await page.getByTestId("people-minus").click();
    await expect(page.getByTestId("people-value")).toHaveText("10 guests");
    await expect(page.getByTestId("people-minus")).toBeDisabled();
    await expect(page.getByTestId("token-occasion").locator("option")).toHaveText(["birthday", "baby shower", "work event", "long lunch", "other"]);
    await page.getByTestId("token-package").selectOption("long-lunch");
    await expect(page.getByTestId("package-detail")).toContainText("Long Lunch");
    await expect(page.getByTestId("package-detail")).toContainText("from $26.50 pp");
    await expect(page.getByTestId("package-detail")).toContainText("Mortadella Focaccia");
    await expect(page.getByTestId("function-form")).toContainText("Demo pricing");
  });

  test("a function quote request is sealed with the quote message, stored, and shows in My bookings", async ({ page }) => {
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/?type=function");
    await ready(page, "function");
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
    await expect(page.getByTestId("book-seal")).toBeVisible();
    await expect(page.getByTestId("sealed-message")).toHaveText("Quote requested");
    await expect(sent).toContainText("Baby shower for 20 guests, Brunch Table package");
    await expect(sent).not.toContainText(/confirmed/i);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("sole.enquiries.v1") ?? "[]"));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ kind: "function", people: 20, date: "2026-11-29", time: "11:00", phone: "0412 345 678", details: { occasion: "baby shower", package: "Brunch Table" } });

    await signUp(page);
    await page.goto("/account/#bookings");
    await expect(page.getByTestId("my-booking")).toHaveCount(1);
    await expect(page.getByTestId("my-booking")).toContainText("Function quote");
    await expect(page.getByTestId("my-booking")).toContainText("Baby shower for 20 guests");
  });

  test("catering: platter pricing and steppers as a list on the card; pick-up or delivery; the quote is sealed", async ({ page }) => {
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/?type=catering");
    await ready(page, "catering");
    await expect(page.getByTestId("platter-list")).toContainText("Focaccia Tray");
    await expect(page.getByTestId("platter-list")).toContainText("from $16 pp");
    await expect(page.getByTestId("platter-qty-focaccia")).toHaveText("2");
    await page.getByTestId("platter-plus-treats").click();
    await expect(page.getByTestId("platter-qty-treats")).toHaveText("1");
    await expect(page.getByTestId("platter-note")).toContainText("3 platters chosen");
    await page.getByTestId("platter-minus-treats").click();
    for (let i = 0; i < 10; i++) await page.getByTestId("people-plus").click();
    await expect(page.getByTestId("people-value")).toHaveText("30 people");
    for (let i = 0; i < 20; i++) await page.getByTestId("people-minus").click();
    await expect(page.getByTestId("people-value")).toHaveText("10 people");
    await expect(page.getByTestId("people-minus")).toBeDisabled();
    await expect(page.getByTestId("catering-form")).toContainText("Demo pricing");

    await page.getByTestId("token-method").getByRole("radio", { name: "Delivery" }).click();
    await expect(page.getByTestId("token-method").getByRole("radio", { name: "Delivery" })).toHaveAttribute("aria-checked", "true");
    await page.getByTestId("token-date").click();
    await page.locator('[data-day="2026-11-30"]').click();
    await page.locator('[data-slot="12:00"]').click();
    await page.getByLabel("Phone").fill("0412345678");
    await page.getByTestId("enquiry-submit").click();
    await expect(page.getByTestId("enquiry-sent")).toContainText("Platters for 10 people, delivery");
    await expect(page.getByTestId("sealed-message")).toHaveText("Quote requested");
  });

  test("phones: the card fills the width, the flip still works, the seal is smaller; the day picker is a bottom sheet", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/");
    await ready(page, "booking");
    const card = (await page.getByTestId("book-card").boundingBox())!;
    expect(card.width).toBeGreaterThan(340);
    await page.getByTestId("token-date").click();
    await expect.poll(async () => {
      const panel = (await page.locator(".bk-tray-panel").boundingBox())!;
      return Math.round(panel.y + panel.height);
    }).toBe(812);
    await expect(page.getByTestId("day-chips").locator("button")).toHaveCount(14);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("picker-date")).toHaveCount(0);
    await page.getByTestId("book-tab-catering").click();
    await expect(page.locator("h1")).toHaveText("Focaccia, by the tray.");
    await page.getByTestId("book-tab-table").click();
    await ready(page, "booking");
    await page.getByTestId("token-date").click();
    await page.locator('[data-day="2026-11-27"]').click();
    await page.locator('[data-slot="10:00"]').click();
    await page.getByTestId("token-name").fill("Ada Lovell");
    await page.getByLabel("Phone").fill("0412 345 678");
    await page.getByTestId("booking-submit").click();
    await expect(page.getByTestId("book-seal")).toBeVisible();
    // once it has been pressed down (it starts a little larger, in the air)
    await expect.poll(async () => (await page.getByTestId("book-seal").boundingBox())!.width).toBeLessThanOrEqual(90);
  });
});
