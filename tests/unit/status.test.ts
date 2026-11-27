import { describe, expect, it } from "vitest";
import { business, opening, site } from "@/lib/content";
import { STATUSES, openingView } from "@/lib/status";

describe("the opening status", () => {
  it("has three states and defaults to grand-opening", () => {
    expect(STATUSES).toEqual(["grand-opening", "opening-soon", "open"]);
    expect(business.status).toBe("grand-opening");
    expect(opening.status).toBe("grand-opening");
  });

  it("grand-opening: the full site, plus the line above the kicker, the poster and the announcement bar", () => {
    const view = openingView("grand-opening", site.opening);
    expect(view.heroLine).toBe("Now open in St Clair — grand opening soon.");
    expect(view.poster).toEqual({ title: "Grand opening", text: "Date coming soon. Follow us so you don't miss it.", cta: "Instagram" });
    expect(view.announcement).toBe(true);
    expect(view.headline).toBeNull();
    expect(view.shop).toBe(true);
    expect(view.book).toBe("booking");
    expect(view.menuPreview).toBeNull();
    // no dates, no free-gift promises
    const words = JSON.stringify(site.opening.poster) + site.opening.heroLine;
    expect(words).not.toMatch(/\d{1,2}\s?(st|nd|rd|th)?\s(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|free|gift/i);
  });

  it("opening-soon: the hero says so, Book is the opening list, no cart, the menu is a preview", () => {
    const view = openingView("opening-soon", site.opening);
    expect(view.headline).toEqual({ text: "ŚOLE opens soon in St Clair.", accent: "soon" });
    expect(view.headline!.text).toContain(view.headline!.accent);
    expect(view.book).toBe("list");
    expect(view.list.title).toBe("Join the opening list");
    expect(view.shop).toBe(false);
    expect(view.menuPreview).toBeTruthy();
    expect(view.poster).toBeNull();
    expect(view.heroLine).toBeNull();
  });

  it("open: no opening notices at all", () => {
    const view = openingView("open", site.opening);
    expect(view.announcement).toBe(false);
    expect(view.heroLine).toBeNull();
    expect(view.poster).toBeNull();
    expect(view.headline).toBeNull();
    expect(view.visitNotice).toBe(false);
    expect(view.menuPreview).toBeNull();
    expect(view.shop).toBe(true);
    expect(view.book).toBe("booking");
  });
});
