import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { business, hasDemoContent, heroPacks, menu, menuItems, menuTabs, signatures, site, slugify } from "@/lib/content";
import { tearClipLeft, tearClipRight, tearPointCount } from "@/lib/tear";
import { memberNumber, stampDate, stampTilt } from "@/lib/society";

const read = (file: string) => readFileSync(path.resolve(import.meta.dirname, "..", "..", file), "utf8");

describe("the content layer", () => {
  it("always writes ŚOLE with the accent", () => {
    expect(business.name).toBe("ŚOLE");
    expect(business.name.codePointAt(0)).toBe(0x015a);
    expect(business.fullName).toBe("ŚOLE Coffee House & Bar");
    expect(slugify("ŚOLE Society")).toBe("sole-society");
    // no page or component spells it without the accent
    const sources = ["content/site.json", "content/functions.json", "content/menu.json"].map(read).join("\n");
    expect(sources).not.toMatch(/\bSOLE\b/);
  });

  it("carries the copy of the build prompt, word for word", () => {
    expect(site.kicker).toBe("COFFEE HOUSE & BAR · ST CLAIR");
    expect(site.hero.headline).toBe("A little European charm, a lot of soul.");
    expect(site.hero.headline).toContain(site.hero.accent);
    expect(site.hero.ctas.map((cta) => cta.label)).toEqual(["Book a table", "See the menu"]);
    expect(heroPacks.map((pack) => [pack.label, pack.line])).toEqual([
      ["COFFEE", "Espresso from first light."],
      ["BRUNCH", "Long breakfasts, slow lunches."],
      ["DELI", "Artisan focaccia, made for sharing."],
      ["BAR", "Spritz, wine and cocktails."],
    ]);
    expect(heroPacks.map((pack) => pack.href)).toEqual(["/menu/#coffee", "/menu/#brunch", "/menu/#deli", "/menu/#bar"]);
    expect(site.story.title).toBe("A home away from home.");
    expect(site.story.signoff).toBe("With love, ŚOLE");
    expect(business.story.paragraphs).toHaveLength(4);
    expect(site.entries.map((entry) => `${entry.title}: ${entry.line}`)).toEqual([
      "Menu: Coffee, brunch, deli and bar.",
      "Book: Brunch, long lunches and functions.",
      "The ŚOLE Society: Eight stamps, a coffee on us.",
    ]);
    expect(site.announcement).toBe("Grand opening soon — follow @sole.coffee.house.bar for the date.");
    expect(site.menu.title).toBe("The menu.");
    expect(site.menu.sub).toBe("Coffee · Brunch · Deli · Bar");
    expect(site.menu.demoNote).toBe("Sample menu — our full menu is coming soon.");
    expect(site.cart.demoNote).toBe("Demo — no payment is taken");
    expect([site.book.table, site.book.function, site.book.catering]).toEqual(["Save us a seat.", "Host it at ŚOLE.", "Focaccia, by the tray."]);
    expect(site.book.quote).toBe("Thanks — we’ll call you within 24 hours with a quote.");
    expect(site.society.title).toBe("The ŚOLE Society.");
    expect(site.society.sub).toBe("One stamp for every visit. Eight stamps, a coffee on us.");
    expect(site.auth).toEqual({ login: "Welcome back.", signup: "Your first stamp is on us." });
    expect(site.about.title).toBe("The journey of ŚOLE.");
    expect(site.about.quote).toBe("The best moments happen around a table.");
    expect(site.about.ending).toBe("Come say hello.");
    expect(site.visit.title).toBe("St Clair, Adelaide");
    expect(site.footer.family).toBe("Our family of cafés: Lumi Lane · Lightsview — Le Bon · Dernancourt");
    expect(site.footer.demoNote).toBe("Demo website — menu, prices, hours and contact details are placeholders.");
  });

  it("flags every placeholder, and knows the site still has demo content", () => {
    expect(business.address.demo).toBe(true);
    expect(business.phone.demo).toBe(true);
    expect(business.email.demo).toBe(true);
    expect(business.hours.demo).toBe(true);
    expect(business.orderUrl).toBeNull();
    expect(menuItems.every((item) => item.demo)).toBe(true);
    expect(hasDemoContent).toBe(true);
    // only Instagram is real contact data
    expect(business.instagramUrl).toBe("https://www.instagram.com/sole.coffee.house.bar/");
  });

  it("groups the menu under five tabs, with Little Treats under Deli", () => {
    expect(menuTabs.map((tab) => tab.label)).toEqual(["Coffee", "Brunch", "Deli", "Bar", "Açaí"]);
    expect(menu.map((group) => group.items.length)).toEqual([7, 6, 10, 4, 3]);
    expect(menuItems).toHaveLength(30);
    expect(menuItems.find((item) => item.name === "Cannoli")).toMatchObject({ tab: "deli", section: "Little Treats", id: "deli--cannoli" });
    expect(signatures.map((item) => item.name)).toEqual(["Eggs on Toast", "Mezze Board", "Smashed Avocado", "Cappuccino"]);
  });

  it("gives the six demo photos to matching items; the rest get the typographic tile", () => {
    const withPhoto = menuItems.filter((item) => item.tile).map((item) => `${item.name}=${item.tile?.id}`);
    expect(withPhoto).toEqual([
      "Cappuccino=demo-cappuccino-tile",
      "Iced Latte=demo-iced-latte-tile",
      "Eggs on Toast=demo-eggs-toast-tile",
      "Mortadella Focaccia=demo-focaccia-tile",
      "Aperol Spritz=demo-spritz-tile",
      "Classic Açaí Bowl=demo-acai-tile",
    ]);
    expect(menuItems.filter((item) => !item.tile)).toHaveLength(24);
  });
});

describe("the torn-paper line", () => {
  it("is one irregular line from top to bottom, the same on both halves", () => {
    expect(tearPointCount).toBeGreaterThan(30);
    const points = [...tearClipLeft.matchAll(/L([\d.]+) ([\d.-]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const line = points.slice(0, tearPointCount);
    // it wanders around the middle of the screen and never doubles back up
    expect(line.every(([x]) => x > 0.4 && x < 0.6)).toBe(true);
    expect(line.every(([, y], i) => i === 0 || y > line[i - 1][1])).toBe(true);
    // no two steps are alike: it does not repeat
    const steps = line.slice(1).map(([x, y], i) => `${(x - line[i][0]).toFixed(4)},${(y - line[i][1]).toFixed(4)}`);
    expect(new Set(steps).size).toBe(steps.length);
    // the right half is cut along the very same points
    expect(tearClipRight.slice(tearClipRight.indexOf("L"), tearClipRight.lastIndexOf("L"))).toBe(tearClipLeft.slice(tearClipLeft.indexOf("L"), tearClipLeft.lastIndexOf("L")));
  });
});

describe("Society card details", () => {
  it("makes a stable member number and short stamp dates", () => {
    expect(memberNumber("Ada Lovell", "2026-11-27")).toMatch(/^SO-2711-\d{4}$/);
    expect(memberNumber("Ada Lovell", "2026-11-27")).toBe(memberNumber(" ada lovell ", "2026-11-27"));
    expect(stampDate("2026-11-27")).toBe("27 Nov");
    expect(stampDate("")).toBe("");
  });

  it("tilts each seal a little, within seven degrees", () => {
    const tilts = Array.from({ length: 8 }, (_, i) => stampTilt(i, 0));
    expect(tilts.every((t) => Math.abs(t) <= 7)).toBe(true);
    expect(new Set(tilts).size).toBeGreaterThan(4);
  });
});
