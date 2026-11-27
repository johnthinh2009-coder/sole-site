import Link from "next/link";
import { business, opening, site } from "@/lib/content";
import { NavLinks } from "@/components/NavLinks";
import { CartButton } from "@/components/CartButton";
import { MobileMenu } from "@/components/MobileMenu";
import { AccountMenu } from "@/components/AccountMenu";
import { IconInstagram } from "@/components/Icons";

/**
 * The header: the announcement bar (while the grand opening is still to come),
 * then the ŚOLE wordmark on the left, the pages in wide-tracked caps in the
 * middle, Sign in and the cart on the right. `tone="wall"` sits on the
 * burgundy wall (gold); `tone="paper"` sits on ivory. It is never fixed, so it
 * can't cover content.
 */
export function SiteHeader({ tone = "paper" }: { tone?: "paper" | "wall" }) {
  return (
    <header className={`site-header site-header--${tone} ${tone === "wall" ? "on-dark" : ""}`.trim()}>
      {opening.announcement && (
        <p className="announce on-dark" data-testid="announcement">
          <span>{site.announcement}</span>{" "}
          <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="announce-link">
            <IconInstagram size={15} />
            <span>Instagram</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      )}
      <div className="site-header-inner">
        <Link href="/" className="site-logo" aria-label={`${business.fullName}: home`}>
          <span className="mark mark-wordmark" />
        </Link>
        <NavLinks />
        <div className="site-header-end">
          <AccountMenu />
          {opening.shop && <CartButton />}
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
