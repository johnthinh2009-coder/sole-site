import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { business, findUs, heroStills, hasDemoContent, image, moments, menu, menuItems, menuTabs, nicheItems, signaturePanels, signatures, site, slugify } from "@/lib/content";
import { LIP_BAND, tearLeft, tearRight, tearWindow } from "@/lib/tear";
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

  it("carries the copy of the v2 brief, word for word", () => {
    expect(site.kicker).toBe("ŚOLE · COFFEE HOUSE & BAR · ST CLAIR");
    expect(site.hero.headline).toBe("A little European charm, a lot of soul.");
    expect(site.hero.accent).toBe("soul");
    expect(site.hero.ctas.map((cta) => cta.label)).toEqual(["See the menu", "Book a table"]);
    expect(moments.map((m) => [m.label, m.line])).toEqual([
      ["7 AM · COFFEE", "First light, first pour."],
      ["10 AM · BRUNCH", "Long mornings, slow plates."],
      ["1 PM · DELI", "Focaccia, wrapped to go."],
      ["7 PM · BAR", "Evenings under the arches."],
    ]);
    expect(site.signatures.kicker).toBe("SIGNATURES");
    expect(site.niches.title).toBe("Every dish has its own arch.");
    expect(site.niches.link).toBe("See the full menu");
    expect(site.opening.poster).toEqual({ title: "Grand opening soon", text: "We're pouring in St Clair while we get ready for the big day. Follow along for the date.", cta: "Follow on Instagram" });
    expect(site.opening.openPoster.title).toBe("Now open in St Clair");
    expect(site.menu.kicker).toBe("THE MENU");
    expect(site.menu.title).toBe("Coffee to cocktails.");
    expect(site.menu.demoNote).toBe("Sample menu — our full menu is coming soon.");
    expect(site.cart.demoNote).toBe("Demo — no payment is taken");
    expect([site.book.table, site.book.function, site.book.catering]).toEqual(["Save us a seat.", "Host it at ŚOLE.", "Focaccia, by the tray."]);
    expect(site.book.requested).toBe("Requested. We'll confirm by email.");
    expect(site.book.quoted).toBe("Quote requested");
    expect(site.society.steps).toEqual(["Order", "Get sealed", "Eighth one's on us."]);
    expect(site.society.title).toBe("The ŚOLE Society.");
    expect(site.auth).toEqual({ login: "Welcome back.", signup: "Your first stamp is on us." });
    expect(site.about.captions).toEqual(["The pendants", "The cups", "The pour", "The counter"]);
    expect(site.about.close).toBe("Find us in St Clair.");
    expect(site.about.quote).toBe("The best moments happen around a table.");
    expect(business.story.paragraphs).toHaveLength(4);
    expect(site.visit.title).toBe("St Clair, Adelaide");
    expect(findUs.value).toHaveLength(3);
    expect(findUs.demo).toBe(true);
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

  it("groups the menu under its tabs, with Little Treats under Deli", () => {
    expect(menuTabs.map((tab) => tab.label)).toEqual(["Coffee", "Brunch", "Deli", "Bar", "Açaí"]);
    expect(menu.map((group) => group.items.length)).toEqual([7, 6, 10, 4, 3]);
    expect(menuItems).toHaveLength(30);
    expect(menuItems.find((item) => item.name === "Cannoli")).toMatchObject({ tab: "deli", section: "Little Treats", id: "deli--cannoli" });
    expect(signatures.map((item) => item.name)).toEqual(["Cappuccino", "Iced Latte", "Aperol Spritz"]);
    // the signature panels take their prices from menu.json
    expect(signaturePanels.map((panel) => [panel.item.name, panel.item.price, panel.tone])).toEqual([
      ["Cappuccino", 5.5, "ivory"],
      ["Iced Latte", 7, "beige"],
      ["Aperol Spritz", 16, "burgundy"],
    ]);
    expect(nicheItems.map((item) => item.name)).toEqual(["Cappuccino", "Eggs on Toast", "Mortadella Focaccia", "Aperol Spritz"]);
  });

  it("gives the twelve niche photos to their items; the rest get the typographic niche", () => {
    const withPhoto = menuItems.filter((item) => item.tile).map((item) => `${item.name}=${item.tile?.id}`);
    expect(withPhoto).toHaveLength(12);
    expect(withPhoto).toContain("Espresso Martini=niche-espresso-martini-tile");
    expect(withPhoto).toContain("Mezze Board=niche-mezze-board-tile");
    expect(menuItems.filter((item) => !item.tile)).toHaveLength(18);
  });

  it("uses only the v2 image set (and the cup, rendered in code), each logged with its source", () => {
    for (const id of ["bean-l", "bean-r", "tear-lip-l", "tear-lip-r", "m1-coffee-land", "m4-bar-port", "sig-03-spritz", "about-hero-land"]) {
      expect(image(id).source).toBe("ai-demo");
    }
    for (const still of [heroStills.desktop, heroStills.phone]) {
      expect(still?.source).toBe("rendered");
      expect(still?.demo).toBe(false);
    }
    // the stills keep the frames the scene renders: 16:9 and 4:5
    expect(Math.abs(heroStills.desktop!.width / heroStills.desktop!.height - 16 / 9)).toBeLessThan(0.01);
    expect(Math.abs(heroStills.phone!.width / heroStills.phone!.height - 4 / 5)).toBeLessThan(0.01);
    expect(read("content/ai-manifest.md")).toContain("intro-bean.png");
  });
});

describe("the torn-paper line", () => {
  it("is one line from top to bottom, the same on both halves", () => {
    const points = (shape: string) => [...shape.matchAll(/calc\(50% \+ (-?[\d.e-]+) \* var\(--th\)\) ([\d.]+)%/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const left = points(tearLeft);
    expect(left.length).toBeGreaterThan(100);
    // it wanders around the middle and never doubles back up
    expect(left.every(([x]) => Math.abs(x) < 0.12)).toBe(true);
    expect(left.every(([, y], i) => i === 0 || y > left[i - 1][1])).toBe(true);
    // the right half is cut along the very same points
    expect(points(tearRight)).toEqual(left);
    // the window opens on the same line, both ways
    expect(tearWindow.match(/var\(--open\)/g)?.length).toBe(left.length * 2);
    expect(LIP_BAND).toBeGreaterThan(0.1);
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
