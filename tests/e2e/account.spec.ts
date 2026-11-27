import { expect, test } from "@playwright/test";
import { signUp } from "./helpers";

test.describe("header + account", () => {
  test("signed out: a Sign in button next to the cart", async ({ page }) => {
    await page.goto("/menu/");
    const signin = page.getByTestId("account-signin");
    await expect(signin).toHaveText("Sign in");
    await expect(signin).toHaveAttribute("href", /\/login\/?$/);
    await expect(page.locator(".nav .nav-link")).toHaveText(["Menu", "Book", "Society", "About", "Visit"]);
    const a = (await signin.boundingBox())!;
    const cart = (await page.getByTestId("cart-button").boundingBox())!;
    expect(cart.x - (a.x + a.width)).toBeLessThan(16);
    expect(Math.abs(a.y + a.height / 2 - (cart.y + cart.height / 2))).toBeLessThan(2);
  });

  test("the account dropdown: initials, first name, keyboard, outside click, Esc, sign out", async ({ page }) => {
    await signUp(page);
    const button = page.getByTestId("account-button");
    await expect(button).toContainText("AL");
    await expect(button).toContainText("Ada");
    await expect(page.getByTestId("account-signin")).toHaveCount(0);

    await button.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByTestId("account-menu");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("menuitem")).toHaveText(["Profile", "The ŚOLE Society", "My bookings", "Sign out"]);
    await expect(page.getByTestId("account-profile")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByTestId("account-society")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();

    await button.click();
    await expect(menu).toBeVisible();
    await page.mouse.click(5, 500);
    await expect(menu).toBeHidden();

    await button.click();
    await page.getByTestId("account-profile").click();
    await expect(page).toHaveURL(/\/account\/?$/);
    await expect(page.locator("h1")).toHaveText("Hello, Ada.");

    await page.getByTestId("account-button").click();
    await page.getByTestId("account-signout").click();
    await expect(page.getByTestId("account-signin")).toBeVisible();
    await expect(page.getByTestId("account-button")).toHaveCount(0);
  });

  test("/account edits the profile and keeps it; signed out it asks to sign in", async ({ page }) => {
    await page.goto("/account/");
    await expect(page.getByTestId("account-signed-out")).toContainText("Sign in to edit your profile");
    await signUp(page, "Mina Test", "mina@example.com");
    await page.goto("/account/");
    const form = page.getByTestId("profile-form");
    await form.getByLabel("Name").fill("Mina Rossi");
    await form.getByLabel("Phone").fill("0412 345 678");
    await form.getByLabel("Birthday").fill("1990-03-14");
    await page.getByTestId("profile-save").click();
    await expect(page.getByTestId("profile-saved")).toHaveText("Saved.");
    await expect(page.getByTestId("account-button")).toContainText("MR");
    await page.reload();
    await expect(form.getByLabel("Name")).toHaveValue("Mina Rossi");
    await expect(form.getByLabel("Phone")).toHaveValue("0412 345 678");
    await expect(form.getByLabel("Birthday")).toHaveValue("1990-03-14");
    // accounts live in this browser only, with the password stored as a digest
    const users = await page.evaluate(() => JSON.parse(localStorage.getItem("sole.users.v1") ?? "[]"));
    expect(users).toHaveLength(1);
    expect(users[0].passwordHash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(users)).not.toContain("demo-pass-123");
  });
});

test.describe("/login and /signup: through the arch", () => {
  test("Create account: Your first stamp is on us. The light runs round the arch, it opens up, and you are in the Society with a first stamp", async ({ page }) => {
    await page.goto("/login/");
    await page.locator("[data-testid=login-form][data-ready]").waitFor();
    await expect(page.locator("h1")).toHaveText("Welcome back.");
    const arch = page.getByTestId("login-arch");
    // one tall arch in the burgundy wall, lit along its edge, the form inside on ivory
    expect(await arch.locator(".gate-inner").evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).borderTopLeftRadius])).toEqual(["rgb(246, 240, 230)", "999px"]);
    expect(await arch.locator(".gate-led-line").evaluate((el) => getComputedStyle(el).stroke)).toBe("rgb(232, 185, 135)");
    expect(Number(await arch.locator(".gate-led-line").evaluate((el) => getComputedStyle(el).strokeWidth.replace("px", "")))).toBeLessThanOrEqual(2);
    const box = (await arch.boundingBox())!;
    expect(box.height).toBeGreaterThan(box.width);

    await page.getByTestId("tab-signup").click();
    await expect(page).toHaveURL(/\/signup\/?$/);
    await expect(page.locator("h1")).toHaveText("Your first stamp is on us.");
    await page.getByLabel("Your name").fill("Ada Lovell");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Password").fill("demo-pass-123");
    await page.getByTestId("signup-submit").click();
    await expect(arch).toHaveAttribute("data-state", "success");
    await expect(arch.locator(".gate-led-run")).toHaveCSS("animation-name", "led-run");
    await expect(arch).toHaveCSS("animation-name", "gate-open");
    await expect(page).toHaveURL(/\/society\/?$/, { timeout: 6000 });
    // the first stamp really is on the card
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
    await expect(page.getByTestId("society-holder")).toHaveText("Ada Lovell");
  });

  test("Sign in: a wrong password makes the light flicker dim twice, with a plain message; the right one lets you through", async ({ page }) => {
    await signUp(page, "Nora Test", "nora@example.com");
    await page.getByTestId("account-button").click();
    await page.getByTestId("account-signout").click();

    await page.goto("/login/");
    await page.locator("[data-testid=login-form][data-ready]").waitFor();
    const arch = page.getByTestId("login-arch");
    await expect(arch).toHaveAttribute("data-state", "rest");
    await page.getByLabel("Email").fill("nora@example.com");
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByTestId("login-submit").click();
    await expect(arch).toHaveAttribute("data-state", "error");
    await expect(arch.locator(".gate-led-line")).toHaveCSS("animation-name", "led-flicker");
    const error = page.getByTestId("error-form");
    await expect(error).toBeVisible();
    expect(await error.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    expect(await error.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("0px");

    await page.getByLabel("Password").fill("demo-pass-123");
    await page.getByTestId("login-submit").click();
    await expect(arch).toHaveAttribute("data-state", "success");
    await expect(page).toHaveURL(/\/society\/?$/, { timeout: 6000 });
    await expect(page.getByTestId("account-button")).toContainText("Nora");
  });

  test("the form validates before it asks anything of the account store", async ({ page }) => {
    await page.goto("/signup/");
    await page.locator("[data-testid=signup-form][data-ready]").waitFor();
    await page.getByTestId("signup-submit").click();
    for (const field of ["name", "email", "password"]) await expect(page.getByTestId(`error-${field}`)).toBeVisible();
    await expect(page.getByTestId("login-arch")).toHaveAttribute("data-state", "error");
    await expect(page.locator(".gate-fields .note")).toContainText("saved in this browser only");
    await expect(page).toHaveURL(/\/signup\/?$/);
  });

  test("nothing on Book or Login looks like the sister venue: no fill-in sentence, no table scene, no passport", async ({ page }) => {
    for (const route of ["/book/", "/login/", "/signup/"]) {
      await page.goto(route);
      await expect(page.locator(".bk-sentence, .bk-token, .tscene, .rcard, [class*=passport], .lcard")).toHaveCount(0);
      expect(await page.locator("body").innerText()).not.toMatch(/passport/i);
    }
  });
});
