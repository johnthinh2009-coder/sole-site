/**
 * The venue's opening status, one switch in content/business.json:
 *
 *   grand-opening (default)  open, with the grand opening still to come: the
 *                            announcement bar, a line above the hero kicker and
 *                            the "Grand opening" poster on home.
 *   opening-soon             not open yet: the hero says so, Book becomes the
 *                            opening list, no cart or Add buttons, the menu is
 *                            a preview.
 *   open                     no opening notices at all.
 *
 * Pure, so every state can be unit-tested; components read `opening` from
 * lib/content.ts, which is this view for the current status.
 */
export const STATUSES = ["grand-opening", "opening-soon", "open"] as const;
export type Status = (typeof STATUSES)[number];

export type OpeningCopy = {
  heroLine: string;
  poster: { title: string; text: string; cta: string };
  soonHeadline: string;
  soonAccent: string;
  list: { title: string; sub: string; submit: string; thanks: string };
  menuPreview: string;
};

export type OpeningView = {
  status: Status;
  /** the slim bar above the header */
  announcement: boolean;
  /** the small line above the hero kicker, or null */
  heroLine: string | null;
  /** replaces the hero headline (and its accent word) while not open yet */
  headline: { text: string; accent: string } | null;
  /** the "Grand opening" poster block on home, or null */
  poster: OpeningCopy["poster"] | null;
  /** the cart, its drawer and every Add button */
  shop: boolean;
  /** Book is the booking forms, or the opening list */
  book: "booking" | "list";
  /** the opening list's copy (used while book is "list") */
  list: OpeningCopy["list"];
  /** a line on the menu saying it is a preview, or null */
  menuPreview: string | null;
  /** the opening line on /visit */
  visitNotice: boolean;
};

export function openingView(status: Status, copy: OpeningCopy): OpeningView {
  const soon = status === "opening-soon";
  return {
    status,
    announcement: status !== "open",
    heroLine: status === "grand-opening" ? copy.heroLine : null,
    headline: soon ? { text: copy.soonHeadline, accent: copy.soonAccent } : null,
    poster: status === "grand-opening" ? copy.poster : null,
    shop: !soon,
    book: soon ? "list" : "booking",
    list: copy.list,
    menuPreview: soon ? copy.menuPreview : null,
    visitNotice: status !== "open",
  };
}
