/**
 * The venue's opening status, one switch in content/business.json:
 *
 *   grand-opening (default)  open, with the grand opening still to come: the
 *                            hero's status line says so and home shows the
 *                            "Grand opening soon" poster.
 *   opening-soon             not open yet: the same poster, Book becomes the
 *                            opening list, no cart or Add buttons, the menu is
 *                            a preview.
 *   open                     the poster says "Now open in St Clair" with the
 *                            hours; no opening notices anywhere else.
 *
 * Pure, so every state can be unit-tested; components read `opening` from
 * lib/content.ts, which is this view for the current status.
 */
export const STATUSES = ["grand-opening", "opening-soon", "open"] as const;
export type Status = (typeof STATUSES)[number];

export type OpeningCopy = {
  statusLine: Record<Status, string>;
  poster: { title: string; text: string; cta: string };
  openPoster: { title: string };
  list: { title: string; sub: string; submit: string; thanks: string };
  menuPreview: string;
};

export type OpeningView = {
  status: Status;
  /** the line under the hero headline */
  statusLine: string;
  /** home's poster: the grand opening (with Instagram), or "now open" with the hours */
  poster: { kind: "soon"; title: string; text: string; cta: string } | { kind: "open"; title: string };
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
    statusLine: copy.statusLine[status],
    poster: status === "open" ? { kind: "open", title: copy.openPoster.title } : { kind: "soon", ...copy.poster },
    shop: !soon,
    book: soon ? "list" : "booking",
    list: copy.list,
    menuPreview: soon ? copy.menuPreview : null,
    visitNotice: status !== "open",
  };
}
