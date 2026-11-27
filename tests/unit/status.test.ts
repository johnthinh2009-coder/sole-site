import { describe, expect, it } from "vitest";
import { business, opening, site } from "@/lib/content";
import { STATUSES, openingView } from "@/lib/status";

describe("the opening status", () => {
  it("has three states and defaults to grand-opening", () => {
    expect(STATUSES).toEqual(["grand-opening", "opening-soon", "open"]);
    expect(business.status).toBe("grand-opening");
    expect(opening.status).toBe("grand-opening");
  });

  it("grand-opening: the full site, the status line and the Grand opening soon poster", () => {
    const view = openingView("grand-opening", site.opening);
    expect(view.statusLine).toBe("Now open in St Clair · grand opening soon");
    expect(view.poster).toEqual({ kind: "soon", title: "Grand opening soon", text: "We're pouring in St Clair while we get ready for the big day. Follow along for the date.", cta: "Follow on Instagram" });
    expect(view.shop).toBe(true);
    expect(view.book).toBe("booking");
    expect(view.menuPreview).toBeNull();
    // no dates, no free-gift promises
    const words = JSON.stringify(site.opening);
    expect(words).not.toMatch(/\d{1,2}\s?(st|nd|rd|th)?\s(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|free|gift/i);
  });

  it("opening-soon: the same poster, Book is the opening list, no cart, the menu is a preview", () => {
    const view = openingView("opening-soon", site.opening);
    expect(view.statusLine).toBe("ŚOLE opens soon in St Clair.");
    expect(view.poster.kind).toBe("soon");
    expect(view.book).toBe("list");
    expect(view.list.title).toBe("Join the opening list");
    expect(view.shop).toBe(false);
    expect(view.menuPreview).toBeTruthy();
  });

  it("open: the poster says now open (with the hours), no other notices", () => {
    const view = openingView("open", site.opening);
    expect(view.statusLine).toBe("Now open in St Clair");
    expect(view.poster).toEqual({ kind: "open", title: "Now open in St Clair" });
    expect(view.visitNotice).toBe(false);
    expect(view.menuPreview).toBeNull();
    expect(view.shop).toBe(true);
    expect(view.book).toBe("booking");
  });
});
