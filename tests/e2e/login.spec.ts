import { type Page, expect, test } from "@playwright/test";
import { signUp } from "./helpers";

const ready = (page: Page, mode: "login" | "signup") => page.locator(`[data-testid=${mode}-form][data-ready]`).waitFor();
const onCup = (page: Page) => page.getByTestId("cup-name");

test.describe("/login and /signup: the barista writes your name on the cup", () => {
  test("Create account: the first name is written on the order label in marker as it is typed; the password only ticks EXTRA SHOT", async ({ page }) => {
    await page.goto("/signup/");
    await ready(page, "signup");
    await expect(page.locator("h1")).toHaveText("Your first stamp is on us.");
    await expect(onCup(page)).toHaveText("");
    await page.getByLabel("Your name").pressSequentially("Ada");
    await expect(onCup(page)).toHaveText("Ada");
    // letter by letter, each revealed by a clip, the marker tip on the newest
    await expect(onCup(page).locator(".hand-g")).toHaveCount(3);
    expect(await onCup(page).locator(".hand-g").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("hand-write");
    expect(await onCup(page).evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/marker/i);
    expect(await onCup(page).locator(".hand-g").last().evaluate((el) => getComputedStyle(el, "::after").animationName)).toBe("hand-tip");
    // the label: white, a little askew, its printed fields
    const label = page.getByTestId("order-label");
    await expect(label.locator(".olabel-field")).toHaveText(["Name", "Drink", "Extra shot"]);
    expect(await label.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
    await expect(page.getByTestId("label-check").locator("svg")).toHaveCount(0);
    // only the first name
    await page.getByLabel("Your name").fill("Ada Lovell");
    await expect(onCup(page)).toHaveText("Ada");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Password").fill("demo-pass-123");
    await expect(onCup(page)).toHaveText("Ada");
    // the password is never written: the box gets a tick instead
    await expect(page.getByTestId("label-check").locator("svg")).toHaveCount(1);
    expect(await page.getByTestId("login-cup").innerText()).not.toContain("demo-pass-123");
    expect(await page.getByTestId("login-cup").innerText()).not.toContain("ada@example.com");
  });

  test("a new account: an underline and a heart, a MEMBER sticker, the lid presses on and the cup turns; then the Society with a first stamp", async ({ page }) => {
    await page.goto("/signup/");
    await ready(page, "signup");
    await page.getByLabel("Your name").fill("Ada Lovell");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Password").fill("demo-pass-123");
    await page.getByTestId("signup-submit").click();
    await expect(page.getByTestId("login-cup")).toHaveAttribute("data-state", "member");
    await expect(page.getByTestId("member-sticker")).toHaveText("Member");
    await expect(page.getByTestId("member-sticker")).toHaveCSS("animation-name", "slap");
    await expect(page.getByTestId("label-heart")).toBeVisible();
    await expect(page.locator(".lcup-lid")).toHaveCSS("animation-name", "lid-press");
    // then the half turn: the label goes round the cup
    await expect(page.locator(".lcup")).toHaveAttribute("data-turn", "true");
    await expect(page.locator(".lcup-label")).toHaveCSS("animation-name", "cup-turn");
    await expect(page).toHaveURL(/\/society\/$/, { timeout: 8000 });
    await expect(page.getByTestId("stamps")).toHaveAttribute("data-stamps", "1");
    await expect(page.getByTestId("society-holder")).toHaveText("Ada Lovell");
  });

  test("Sign in: the part of the email before the @ is written; a wrong password scribbles it out, with a plain message; the right one underlines it, presses the lid on and turns the cup", async ({ page }) => {
    await signUp(page, "Nora Test", "nora@example.com");
    await page.getByTestId("account-button").click();
    await page.getByTestId("account-signout").click();

    await page.goto("/login/");
    await ready(page, "login");
    await expect(page.locator("h1")).toHaveText("Welcome back.");
    const cup = page.getByTestId("login-cup");
    await expect(cup).toHaveAttribute("data-state", "rest");
    await page.getByLabel("Email").fill("nora@example.com");
    await expect(onCup(page)).toHaveText("nora");
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByTestId("login-submit").click();
    await expect(cup).toHaveAttribute("data-state", "error");
    await expect(page.getByTestId("cup-scribble").locator("path")).toHaveCSS("animation-name", "draw");
    const error = page.getByTestId("error-form");
    await expect(error).toBeVisible();
    expect(await error.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    expect(await error.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("0px");

    await page.getByLabel("Password").fill("demo-pass-123");
    await page.getByTestId("login-submit").click();
    await expect(cup).toHaveAttribute("data-state", "success");
    await expect(onCup(page)).toHaveText("nora");
    await expect(page.getByTestId("label-heart")).toBeVisible();
    await expect(page.locator(".lcup-lid")).toHaveCSS("animation-name", "lid-press");
    await expect(page).toHaveURL(/\/society\/?$/, { timeout: 6000 });
    await expect(page.getByTestId("account-button")).toContainText("Nora");
  });

  test("the form validates before it asks anything of the account store; an error scribbles over the name", async ({ page }) => {
    await page.goto("/signup/");
    await ready(page, "signup");
    await page.getByLabel("Your name").fill("Ada");
    await page.getByTestId("signup-submit").click();
    for (const field of ["email", "password"]) await expect(page.getByTestId(`error-${field}`)).toBeVisible();
    await expect(page.getByTestId("error-email")).toHaveText("Enter a valid email address.");
    await expect(page.getByTestId("login-cup")).toHaveAttribute("data-state", "error");
    await expect(page.getByTestId("cup-scribble")).toBeVisible();
    await expect(page.locator(".gate-fields .note")).toContainText("saved in this browser only");
    await expect(page).toHaveURL(/\/signup\/?$/);
    const users = await page.evaluate(() => localStorage.getItem("sole.users.v1"));
    expect(users === null || JSON.parse(users).length === 0).toBe(true);
  });

  test("everything, the button included, fits on the first screen at 1440×900 and 390×844", async ({ page }) => {
    for (const [w, h] of [
      [1440, 900],
      [390, 844],
    ]) {
      await page.setViewportSize({ width: w, height: h });
      for (const mode of ["login", "signup"] as const) {
        await page.goto(`/${mode}/`);
        await ready(page, mode);
        const button = (await page.getByTestId(`${mode}-submit`).boundingBox())!;
        const cup = (await page.locator(".lcup-cup").boundingBox())!;
        expect(button.y + button.height, `${mode} ${w}`).toBeLessThanOrEqual(h);
        expect(cup.y, `${mode} ${w}`).toBeGreaterThanOrEqual(0);
        expect(cup.height, `${mode} ${w}`).toBeGreaterThan(130);
      }
    }
  });

  test("?next= takes you back where you were going", async ({ page }) => {
    await page.goto("/signup/?next=/book/");
    await ready(page, "signup");
    await page.getByLabel("Your name").fill("Ada Lovell");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Password").fill("demo-pass-123");
    await page.getByTestId("signup-submit").click();
    await expect(page).toHaveURL(/\/book\/$/, { timeout: 8000 });
  });

  test("nothing on Book or Login looks like the sister venue: no table scene, no passport", async ({ page }) => {
    for (const route of ["/book/", "/login/", "/signup/"]) {
      await page.goto(route);
      await expect(page.locator(".tscene, .rcard, [class*=passport], .lcard")).toHaveCount(0);
      expect(await page.locator("body").innerText()).not.toMatch(/passport/i);
    }
  });
});
