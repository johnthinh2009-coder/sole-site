/** The pages: three to the left of the wordmark, two to the right (and all five, in order, in the footer). */
export const NAV_LEFT = [
  { href: "/menu/", label: "Menu" },
  { href: "/book/", label: "Book" },
  { href: "/society/", label: "Society" },
] as const;
export const NAV_RIGHT = [
  { href: "/about/", label: "About" },
  { href: "/visit/", label: "Visit" },
] as const;
export const NAV = [...NAV_LEFT, ...NAV_RIGHT] as const;

/** the phone sheet: each in its own arch */
export const NAV_SHEET = [
  { href: "/menu/", label: "Menu" },
  { href: "/book/", label: "Book" },
  { href: "/society/", label: "Society" },
  { href: "/about/", label: "About" },
  { href: "/visit/", label: "Visit" },
] as const;
