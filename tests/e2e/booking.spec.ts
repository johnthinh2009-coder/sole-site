import { type Page, expect, test } from "@playwright/test";
import { THURSDAY_1015, signUp } from "./helpers";

const ready = (page: Page, kind: string) => page.locator(`[data-testid=${kind}-form][data-ready]`).waitFor();

test.describe("/book: grouped tabs, a sentence, the order line, a ticket", () => {
  test("tabs grouped At ŚOLE (Table · Function) and At your place (Catering); deep-linkable with ?type=", async ({ page }) => {
    await page.goto("/book/", { waitUntil: "networkidle" });
    const tabs = page.getByTestId("book-tabs");
    await expect(tabs.locator(".bk-group-label")).toHaveText(["At ŚOLE", "At your place"]);
    await expect(tabs.locator(".bk-group").nth(0).getByRole("tab")).toHaveText(["Table", "Function"]);
    await expect(tabs.locator(".bk-group").nth(1).getByRole("tab")).toHaveText(["Catering"]);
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

  test("the table form is one sentence; the order line puts a cup on the counter per guest", async ({ page }) => {
    await page.goto("/book/");
    await ready(page, "booking");
    const sentence = page.getByTestId("table-sentence");
    await expect(sentence).toContainText("A table for");
    await expect(sentence).toContainText("on");
    await expect(sentence).toContainText("under the name");
    await expect(sentence.getByTestId("guests-value")).toHaveText("2 guests");
    await expect(sentence.getByTestId("token-date")).toBeVisible();
    await expect(sentence.getByTestId("token-time")).toBeVisible();
    await expect(sentence.getByTestId("token-name")).toBeVisible();

    const line = page.getByTestId("order-line");
    await expect(line).toHaveAttribute("data-kind", "table");
    await expect(line.getByTestId("ol-cup")).toHaveCount(2);
    await page.getByTestId("guests-plus").click();
    await expect(line.getByTestId("ol-cup")).toHaveCount(3);
    await expect(line).toContainText("A table for 3");
    await page.getByTestId("guests-minus").click();
    await expect(line.getByTestId("ol-cup")).toHaveCount(2);
    // the cups float: transform only
    expect(await line.getByTestId("ol-cup").first().evaluate((el) => getComputedStyle(el).animationName)).not.toBe("none");
  });

  test("limits: a table is 1–8 with a suggestion from 6; the 9th guest makes it a function, with the guests carried over", async ({ page }) => {
    await page.goto("/book/");
    await ready(page, "booking");
    await page.getByTestId("guests-minus").click();
    await expect(page.getByTestId("guests-value")).toHaveText("1 guest");
    await expect(page.getByTestId("guests-minus")).toBeDisabled();
    await expect(page.getByTestId("table-suggest")).toHaveCount(0);
    for (let i = 0; i < 5; i++) await page.getByTestId("guests-plus").click();
    await expect(page.getByTestId("guests-value")).toHaveText("6 guests");
    await expect(page.getByTestId("table-suggest")).toBeVisible();
    await page.getByTestId("guests-plus").click();
    await page.getByTestId("guests-plus").click();
    await expect(page.getByTestId("guests-value")).toHaveText("8 guests");
    await expect(page.getByTestId("book-tab-table")).toHaveAttribute("aria-selected", "true");
    // the 9th
    await page.getByTestId("guests-plus").click();
    await expect(page).toHaveURL(/\?type=function$/);
    await ready(page, "function");
    await expect(page.getByTestId("people-value")).toHaveText("9 guests");
    await expect(page.getByTestId("order-line")).toHaveAttribute("data-kind", "function");
    await expect(page.getByTestId("ol-glass")).toHaveCount(9);
  });

  test("function: 9–40 guests, past 40 talk to us; packages priced from the menu", async ({ page }) => {
    await page.goto("/book/?type=function");
    await ready(page, "function");
    await expect(page.getByTestId("people-value")).toHaveText("9 guests");
    await expect(page.getByTestId("people-minus")).toBeDisabled();
    for (let i = 0; i < 31; i++) await page.getByTestId("people-plus").click();
    await expect(page.getByTestId("people-value")).toHaveText("40 guests");
    await expect(page.getByTestId("talk-to-us")).toHaveCount(0);
    await page.getByTestId("people-plus").click();
    await expect(page.getByTestId("people-value")).toHaveText("40 guests");
    await expect(page.getByTestId("talk-to-us")).toBeVisible();
    await expect(page.getByTestId("token-occasion").locator("option")).toHaveText(["birthday", "baby shower", "work event", "long lunch", "other"]);
    await page.getByTestId("token-package").selectOption("long-lunch");
    await expect(page.getByTestId("package-detail")).toContainText("Long Lunch");
    await expect(page.getByTestId("package-detail")).toContainText("from $26.50 pp");
    await expect(page.getByTestId("package-detail")).toContainText("Mortadella Focaccia");
    await expect(page.getByTestId("function-form")).toContainText("Demo pricing");
  });

  test("guests, day, time and name carry over between the tabs", async ({ page }) => {
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/?type=function");
    await ready(page, "function");
    for (let i = 0; i < 3; i++) await page.getByTestId("people-plus").click();
    await page.getByTestId("token-date").click();
    await page.locator('[data-day="2026-11-29"]').click();
    await page.locator('[data-slot="11:00"]').click();
    await page.getByTestId("book-tab-catering").click();
    await ready(page, "catering");
    // 12 guests is above catering's minimum of 10, so it carries as is
    await expect(page.getByTestId("people-value")).toHaveText("12 people");
    await expect(page.getByTestId("token-date")).toHaveText("Sun 29 Nov");
    await expect(page.getByTestId("token-time")).toHaveText("11:00am");
    await expect(page.getByTestId("order-line")).toHaveAttribute("data-kind", "catering");
    await expect(page.getByTestId("ol-box")).toHaveCount(2);

    await page.goto("/book/");
    await ready(page, "booking");
    await page.getByTestId("token-name").fill("Ada Lovell");
    await page.getByTestId("token-date").click();
    await page.locator('[data-day="2026-11-30"]').click();
    await page.locator('[data-slot="12:00"]').click();
    await page.getByTestId("book-tab-function").click();
    await ready(page, "function");
    await expect(page.getByTestId("token-date")).toHaveText("Mon 30 Nov");
    await expect(page.getByTestId("token-time")).toHaveText("12:00pm");
    // the name comes back when the table tab does
    await page.getByTestId("book-tab-table").click();
    await ready(page, "booking");
    await expect(page.getByTestId("token-name")).toHaveValue("Ada Lovell");
    await expect(page.getByTestId("token-date")).toHaveText("Mon 30 Nov");
  });

  test("table: errors, then a request saved in this browser; the cups lift and a ticket prints", async ({ page }) => {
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

    await expect(page.getByTestId("order-line")).toHaveAttribute("data-lift", "true");
    const done = page.getByTestId("booking-confirmation");
    await expect(page.getByTestId("ticket-card")).toBeVisible();
    expect(await page.getByTestId("ticket-card").evaluate((el) => getComputedStyle(el).animationName)).not.toBe("none");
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

  test("a function quote request prints a Quote requested ticket, is stored, and shows in My bookings", async ({ page }) => {
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/?type=function");
    await ready(page, "function");
    await page.getByTestId("enquiry-submit").click();
    await expect(page.getByTestId("token-date")).toBeFocused();
    await expect(page.getByTestId("error-date")).toBeVisible();

    for (let i = 0; i < 11; i++) await page.getByTestId("people-plus").click();
    await page.getByTestId("token-occasion").selectOption("baby shower");
    await page.getByTestId("token-date").click();
    await page.locator('[data-day="2026-11-29"]').click();
    await page.locator('[data-slot="11:00"]').click();
    await page.getByLabel("Phone").fill("0412 345 678");
    await page.getByLabel(/Notes/).fill("Two vegetarian, budget around $600");
    await page.getByTestId("enquiry-submit").click();

    const sent = page.getByTestId("enquiry-sent");
    await expect(page.getByTestId("ticket-card")).toBeVisible();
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

  test("catering: 10 and up, platter steppers, pick-up or delivery, boxes stack on the counter; the quote prints", async ({ page }) => {
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/?type=catering");
    await ready(page, "catering");
    await expect(page.getByTestId("people-value")).toHaveText("10 people");
    await expect(page.getByTestId("people-minus")).toBeDisabled();
    await expect(page.getByTestId("ol-box")).toHaveCount(1);
    await expect(page.getByTestId("order-line").locator(".ol-croissant")).toHaveCount(1);
    await expect(page.getByTestId("platter-list")).toContainText("Focaccia Tray");
    await expect(page.getByTestId("platter-list")).toContainText("from $16 pp");
    await expect(page.getByTestId("platter-qty-focaccia")).toHaveText("2");
    await page.getByTestId("platter-plus-treats").click();
    await expect(page.getByTestId("platter-qty-treats")).toHaveText("1");
    await expect(page.getByTestId("platter-note")).toContainText("3 platters chosen");
    await page.getByTestId("platter-minus-treats").click();
    for (let i = 0; i < 20; i++) await page.getByTestId("people-plus").click();
    await expect(page.getByTestId("people-value")).toHaveText("30 people");
    await expect(page.getByTestId("ol-box")).toHaveCount(3);
    for (let i = 0; i < 20; i++) await page.getByTestId("people-minus").click();
    await expect(page.getByTestId("people-value")).toHaveText("10 people");
    await expect(page.getByTestId("catering-form")).toContainText("Demo pricing");

    await page.getByTestId("token-method").getByRole("radio", { name: "Delivery" }).click();
    await expect(page.getByTestId("token-method").getByRole("radio", { name: "Delivery" })).toHaveAttribute("aria-checked", "true");
    await expect(page.getByTestId("order-line")).toContainText("Delivered to you");
    await page.getByTestId("token-date").click();
    await page.locator('[data-day="2026-11-30"]').click();
    await page.locator('[data-slot="12:00"]').click();
    await page.getByLabel("Phone").fill("0412345678");
    await page.getByTestId("enquiry-submit").click();
    await expect(page.getByTestId("enquiry-sent")).toContainText("Platters for 10 people, delivery");
    await expect(page.getByTestId("sealed-message")).toHaveText("Quote requested");
  });

  test("phones: the form fills the width with 44px steppers; the day picker is a bottom sheet", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.clock.setFixedTime(THURSDAY_1015);
    await page.goto("/book/");
    await ready(page, "booking");
    const card = (await page.getByTestId("book-card").boundingBox())!;
    expect(card.width).toBeGreaterThan(330);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    const plus = (await page.getByTestId("guests-plus").boundingBox())!;
    expect(Math.min(plus.width, plus.height)).toBeGreaterThanOrEqual(44);
    await page.getByTestId("token-date").click();
    await expect.poll(async () => {
      const panel = (await page.locator(".bk-tray-panel").boundingBox())!;
      return Math.round(panel.y + panel.height);
    }).toBe(812);
    await expect(page.getByTestId("day-chips").locator("button")).toHaveCount(14);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("picker-date")).toHaveCount(0);
    await page.getByTestId("token-date").click();
    await page.locator('[data-day="2026-11-27"]').click();
    await page.locator('[data-slot="10:00"]').click();
    await page.getByTestId("token-name").fill("Ada Lovell");
    await page.getByLabel("Phone").fill("0412 345 678");
    await page.getByTestId("booking-submit").click();
    await expect(page.getByTestId("ticket-card")).toBeVisible();
    const ticket = (await page.getByTestId("ticket-card").boundingBox())!;
    expect(ticket.x).toBeGreaterThanOrEqual(0);
    expect(ticket.x + ticket.width).toBeLessThanOrEqual(375);
  });
});
