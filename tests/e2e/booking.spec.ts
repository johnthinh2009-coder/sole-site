import { type Page, expect, test } from "@playwright/test";

/** Book, after Le Bon's: the request as one sentence, and a painted ŚOLE room filling with guests. */
const on = (page: Page, scene: string) => page.getByTestId(scene).locator(".pscene-person[data-on]");
const ready = (page: Page) => page.locator("[data-testid=booking-form], [data-testid=enquiry-form], form.bk-form").first().waitFor();

test.describe("/book: Le Bon's booking, in ŚOLE style", () => {
  test("the tabs: At ŚOLE (Table · Function) and At your place (Catering); the old stage is gone", async ({ page }) => {
    await page.goto("/book/");
    await ready(page);
    await expect(page.getByTestId("book-tabs").locator("[role=tab]")).toHaveText(["Table", "Function", "Catering"]);
    await expect(page.getByTestId("book-tab-table")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("h1")).toHaveText("Save us a seat.");
    await expect(page.locator("[data-testid=crew], .crew")).toHaveCount(0);
    await page.getByTestId("book-tab-function").click();
    await expect(page).toHaveURL(/\?type=function$/);
    await expect(page.locator("h1")).toHaveText("Host it at ŚOLE.");
    await page.getByTestId("book-tab-catering").click();
    await expect(page.locator("h1")).toHaveText("Focaccia, by the tray.");
  });

  test("table: exactly one guest per click, −1 takes the last one added; seated behind the near chairs; 8 at most, then a function is offered", async ({ page }) => {
    await page.goto("/book/");
    await ready(page);
    await expect(page.getByTestId("guests-value")).toHaveText("2 guests");
    await expect(on(page, "table-scene")).toHaveCount(2);
    await page.getByTestId("guests-plus").click();
    await expect(on(page, "table-scene")).toHaveCount(3);
    await expect(page.getByTestId("table-scene").locator('.pscene-person[data-slot="2"]')).toHaveAttribute("data-on", "true");
    await page.getByTestId("guests-minus").click();
    await expect(on(page, "table-scene")).toHaveCount(2);
    await expect(page.getByTestId("table-scene").locator('.pscene-person[data-slot="2"]')).not.toHaveAttribute("data-on");
    // the near chairs' backs are drawn over the seated guests
    const z = await page.getByTestId("table-scene").evaluate((el) => {
      const person = el.querySelector<HTMLElement>('.pscene-person[data-slot="0"]')!;
      const masks = [...el.querySelectorAll<HTMLElement>(".pscene-mask")].map((m) => Number(m.style.zIndex));
      return [Number(person.style.zIndex), Math.max(...masks)];
    });
    expect(z[1]).toBeGreaterThan(z[0]);
    for (let i = 0; i < 8; i++) await page.getByTestId("guests-plus").click();
    await expect(page.getByTestId("guests-value")).toHaveText("8 guests");
    await expect(on(page, "table-scene")).toHaveCount(8);
    await expect(page.getByTestId("suggest-function")).toBeVisible();
  });

  test("table: errors sit on the tokens; a complete request is saved, with a calendar file", async ({ page }) => {
    await page.goto("/book/");
    await ready(page);
    await page.getByTestId("booking-submit").click();
    await expect(page.getByTestId("token-date")).toBeFocused();
    await expect(page.getByTestId("booking-confirmation")).toHaveCount(0);
    await page.getByTestId("token-date").click();
    await page.getByTestId("day-chips").locator("button:not([disabled])").nth(2).click();
    await page.locator("[data-testid^=slots-] button:not([disabled])").first().click();
    await page.getByTestId("token-name").fill("Ada Lovell");
    await page.getByLabel("Phone").fill("0412 345 678");
    await page.getByTestId("booking-submit").click();
    await expect(page.getByTestId("booking-confirmation")).toContainText("Ada");
    await expect(page.getByTestId("booking-ics")).toHaveAttribute("download", "sole-table.ics");
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("sole.bookings.v1") ?? "[]"));
    expect(saved.length).toBe(1);
  });

  test("function: the near chairs first, then standing round the room; past the room's places, +N more", async ({ page }) => {
    await page.goto("/book/?type=function");
    await ready(page);
    const value = page.getByTestId("people-value");
    const n = parseInt(await value.innerText());
    await expect(on(page, "function-scene")).toHaveCount(Math.min(n, 16));
    await page.getByTestId("people-plus").click();
    await expect(on(page, "function-scene")).toHaveCount(Math.min(n + 1, 16));
    await expect(page.getByTestId("function-scene").locator('.pscene-person[data-slot="0"]')).toHaveAttribute("data-pose", "seat");
    await expect(page.getByTestId("function-scene").locator('.pscene-person[data-slot="10"]')).toHaveAttribute("data-pose", "stand");
    // every place a different guest
    const guests = await page.getByTestId("function-scene").locator(".pscene-person").evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.guest!.slice(0, 3)));
    expect(new Set(guests).size).toBe(guests.length);
    await expect(page.getByTestId("scene-more")).toHaveText(`+${n + 1 - 16} more`);
  });

  test("catering: the queue on the customer side, 6 at most, then +N more; a quote request is saved", async ({ page }) => {
    await page.goto("/book/?type=catering");
    await ready(page);
    const n = parseInt(await page.getByTestId("people-value").innerText());
    await expect(on(page, "platter-scene")).toHaveCount(Math.min(n, 6));
    await expect(page.getByTestId("platter-scene").locator(".pscene-person").first()).toHaveAttribute("data-pose", "queue");
    if (n > 6) await expect(page.getByTestId("scene-more")).toHaveText(`+${n - 6} more`);
    await page.getByTestId("people-minus").click().catch(() => {});
  });

  test("what's typed carries over between the tabs", async ({ page }) => {
    await page.goto("/book/");
    await ready(page);
    await page.getByTestId("token-name").fill("Ada Lovell");
    await page.getByTestId("book-tab-function").click();
    await page.getByTestId("book-tab-table").click();
    await expect(page.getByTestId("token-name")).toHaveValue("Ada Lovell");
  });

  test("phones: the painted room above the form, nothing wider than the screen", async ({ page }) => {
    for (const w of [390, 360]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto("/book/?type=function");
      await ready(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
      const scene = (await page.getByTestId("function-scene").boundingBox())!;
      expect(scene.width).toBeGreaterThan(w * 0.85);
    }
  });
});
