import { expect, test } from "@playwright/test";
import { signUp } from "./helpers";

test.describe("header + account", () => {
  test("signed out: a Sign in button next to the cart", async ({ page }) => {
    await page.goto("/menu/");
    const signin = page.getByTestId("account-signin");
    await expect(signin).toHaveText("Sign in");
    await expect(signin).toHaveAttribute("href", /\/login\/?$/);
    await expect(page.locator(".nav .nav-item")).toHaveText(["Menu", "Book", "Society", "About", "Visit"]);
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

test.describe("/login and /signup: the Society card", () => {
  test("Create account: Your first stamp is on us. The card takes its first gold seal and goes to /society", async ({ page }) => {
    await page.goto("/login/");
    await page.locator("[data-testid=login-form][data-ready]").waitFor();
    await expect(page.locator("h1")).toHaveText("Welcome back.");
    await page.getByTestId("tab-signup").click();
    await expect(page).toHaveURL(/\/signup\/?$/);
    await expect(page.locator("h1")).toHaveText("Your first stamp is on us.");
    const card = page.getByTestId("login-card");
    await expect(card).toHaveAttribute("data-state", "signup");
    // typing tilts the card a little, and writes the name on it
    await page.getByLabel("Your name").fill("Ada Lovell");
    await expect(card).toHaveAttribute("data-state", "tilt");
    await expect(card.locator(".lcard-name")).toHaveText("Ada Lovell");
    await expect.poll(() => card.evaluate((el) => getComputedStyle(el).transform)).not.toBe("matrix(1, 0, 0, 1, 0, 0)");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Password").fill("demo-pass-123");
    await page.getByTestId("signup-submit").click();
    await expect(card).toHaveAttribute("data-state", "sealed");
    await expect(page.getByTestId("login-seal")).toHaveText("Ś");
    await expect(page.getByTestId("login-seal")).toHaveCSS("animation-name", "stamp-press");
    await expect(page).toHaveURL(/\/society\/?$/, { timeout: 6000 });
    // the first stamp really is on the card
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
    await expect(page.getByTestId("society-holder")).toHaveText("Ada Lovell");
  });

  test("Sign in: a wrong password gives a small shake and a plain message; the right one seals and redirects", async ({ page }) => {
    await signUp(page, "Nora Test", "nora@example.com");
    await page.getByTestId("account-button").click();
    await page.getByTestId("account-signout").click();

    await page.goto("/login/");
    await page.locator("[data-testid=login-form][data-ready]").waitFor();
    const card = page.getByTestId("login-card");
    await expect(card).toHaveAttribute("data-state", "rest");
    await page.getByLabel("Email").fill("nora@example.com");
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByTestId("login-submit").click();
    await expect(card).toHaveAttribute("data-state", "shake");
    await expect(card).toHaveCSS("animation-name", "card-shake");
    const error = page.getByTestId("error-form");
    await expect(error).toBeVisible();
    expect(await error.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    expect(await error.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("0px");

    await page.getByLabel("Password").fill("demo-pass-123");
    await page.getByTestId("login-submit").click();
    await expect(card).toHaveAttribute("data-state", "sealed");
    await expect(page.getByTestId("login-seal")).toBeVisible();
    await expect(page).toHaveURL(/\/society\/?$/, { timeout: 6000 });
    await expect(page.getByTestId("account-button")).toContainText("Nora");
  });

  test("the form validates before it asks anything of the account store", async ({ page }) => {
    await page.goto("/signup/");
    await page.locator("[data-testid=signup-form][data-ready]").waitFor();
    await page.getByTestId("signup-submit").click();
    for (const field of ["name", "email", "password"]) await expect(page.getByTestId(`error-${field}`)).toBeVisible();
    await expect(page.locator(".login-fields .note")).toContainText("saved in this browser only");
    await expect(page).toHaveURL(/\/signup\/?$/);
  });
});
