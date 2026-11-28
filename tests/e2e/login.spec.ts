import { expect, test } from "@playwright/test";

test.describe("sign in through the arch", () => {
  test("the LED edge is lit at rest and brightens step by step with the email; underlines draw in on focus", async ({ page }) => {
    await page.goto("/login/");
    await page.locator("[data-testid=login-form][data-ready]").waitFor();
    const arch = page.getByTestId("login-arch");
    const line = arch.locator(".gate-led-line");
    expect(await line.evaluate((el) => getComputedStyle(el).stroke)).toBe("rgb(232, 185, 135)");
    const rest = Number(await line.evaluate((el) => getComputedStyle(el).opacity));
    expect(rest).toBeGreaterThan(0.5);
    await page.getByLabel("Email").fill("ada@exa");
    const some = Number(await arch.evaluate((el) => (el as HTMLElement).style.getPropertyValue("--glow")));
    await page.getByLabel("Email").fill("ada.lovell@example.com");
    const more = Number(await arch.evaluate((el) => (el as HTMLElement).style.getPropertyValue("--glow")));
    expect(some).toBeGreaterThan(0);
    expect(more).toBeGreaterThan(some);
    await page.getByLabel("Password").focus();
    await expect.poll(() => page.locator(".field-line").nth(1).evaluate((el) => getComputedStyle(el, "::after").transform)).toBe("matrix(1, 0, 0, 1, 0, 0)");
  });

  test("the whole arch, button included, fits on the first screen at 1440×900 and 390×844", async ({ page }) => {
    for (const [w, h] of [
      [1440, 900],
      [390, 844],
    ]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/login/");
      await page.locator("[data-testid=login-form][data-ready]").waitFor();
      const button = (await page.getByTestId("login-submit").boundingBox())!;
      const arch = (await page.getByTestId("login-arch").boundingBox())!;
      expect(button.y + button.height, `${w}`).toBeLessThanOrEqual(h);
      expect(arch.y, `${w}`).toBeGreaterThanOrEqual(0);
    }
  });

  test("a mistake: the light flickers dim twice, with a plain message", async ({ page }) => {
    await page.goto("/login/");
    await page.locator("[data-testid=login-form][data-ready]").waitFor();
    await page.getByTestId("login-submit").click();
    await expect(page.getByTestId("login-arch")).toHaveAttribute("data-state", "error");
    await expect(page.locator(".gate-led-line")).toHaveCSS("animation-name", "led-flicker");
    await expect(page.getByTestId("error-email")).toHaveText("Enter a valid email address.");
  });

  test("a new account: the member card appears in the arch with the first seal, the light runs round, and you walk through", async ({ page }) => {
    await page.goto("/signup/");
    await page.locator("[data-testid=signup-form][data-ready]").waitFor();
    await page.getByLabel("Your name").fill("Ada Lovell");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Password").fill("demo-pass-123");
    await page.getByTestId("signup-submit").click();
    const card = page.getByTestId("welcome-card");
    await expect(card).toContainText("Ada Lovell");
    await expect(page.getByTestId("welcome-seal")).toHaveText("Ś");
    await expect(page.getByTestId("login-arch")).toHaveAttribute("data-state", "success", { timeout: 4000 });
    await expect(page.locator(".gate-led-run")).toHaveCount(1);
    await expect(page).toHaveURL(/\/society\/$/, { timeout: 8000 });
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
  });

  test("?next= takes you back where you were going", async ({ page }) => {
    await page.goto("/signup/?next=/book/");
    await page.locator("[data-testid=signup-form][data-ready]").waitFor();
    await page.getByLabel("Your name").fill("Ada Lovell");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Password").fill("demo-pass-123");
    await page.getByTestId("signup-submit").click();
    await expect(page).toHaveURL(/\/book\/$/, { timeout: 8000 });
  });
});
