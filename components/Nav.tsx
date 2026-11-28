"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { business, opening, site } from "@/lib/content";
import { NAV_MAIN } from "@/lib/nav";
import { useSession } from "@/lib/auth";
import { AccountMenu } from "@/components/AccountMenu";
import { CartButton } from "@/components/CartButton";
import { RoundMark } from "@/components/graphic/RoundMark";

const isCurrent = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname === href.slice(0, -1));

/**
 * The clip's thin top bar: the round mark and a small wordmark at the left, the
 * pages in tiny centred caps, EN · the cart · the account at the right, and no
 * bar at all over the page until you scroll (then a cream ground with a
 * hairline). It slides away on the way down and comes back on the way up.
 * Phones: the mark, the cart and "Menu", which opens a burgundy full-screen
 * menu with the pages in big condensed type.
 */
export function Nav() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setHidden(false);
  }

  useEffect(() => {
    let last = window.scrollY;
    let down = false;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 12);
      const delta = y - last;
      if (Math.abs(delta) < 6) return;
      const next = delta > 0 && y > 160;
      if (next !== down) {
        down = next;
        setHidden(next);
      }
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className="nav" data-hidden={(hidden && !open) || undefined} data-solid={solid || undefined} data-testid="site-nav">
        <div className="nav-inner">
          <Link href="/" className="nav-logo" aria-label={`${business.fullName}: home`} data-testid="nav-logo">
            <RoundMark className="nav-logo-mark" size={46} compact />
            <span className="nav-logo-text">
              <span className="mark mark-wordmark" />
              <span className="nav-logo-sub">Coffee</span>
            </span>
          </Link>
          <nav className="nav-links" aria-label="Main">
            {NAV_MAIN.map(({ href, label }) => (
              <Link key={href} href={href} className="nav-link" aria-current={isCurrent(pathname, href) ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="nav-end">
            <span className="nav-lang" aria-label="Language: English">
              {site.nav.lang}
            </span>
            {opening.shop && <CartButton />}
            <AccountMenu />
            <button type="button" className="nav-menu-btn" aria-expanded={open} aria-controls="nav-sheet" onClick={() => setOpen(true)} data-testid="menu-button">
              Menu
            </button>
          </div>
        </div>
      </header>
      {open && <Sheet onClose={() => setOpen(false)} />}
    </>
  );
}

/** Phones: a burgundy full-screen menu, the pages in big condensed type. */
function Sheet({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const session = useSession();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = ref.current;
    const lastFocus = document.activeElement as HTMLElement | null;
    panel?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>("a[href], button")];
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = overflow;
      lastFocus?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div className="sheet on-dark" id="nav-sheet" role="dialog" aria-modal="true" aria-label="Menu" ref={ref} data-testid="nav-sheet">
      <div className="sheet-top">
        <RoundMark className="sheet-mark" size={40} />
        <button type="button" className="sheet-close" onClick={onClose}>
          Close
        </button>
      </div>
      <ul className="sheet-links">
        {NAV_MAIN.map(({ href, label }, i) => (
          <li key={href} style={{ ["--i" as string]: i }}>
            <Link href={href} className="sheet-link" onClick={onClose} aria-current={isCurrent(pathname, href) ? "page" : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="sheet-foot">
        <Link href={session ? "/account/" : "/login/"} className="sheet-small" onClick={onClose}>
          {session ? "Your account" : "Sign in"}
        </Link>
        <Link href="/book/?type=function" className="sheet-small" onClick={onClose}>
          {site.footer.functions}
        </Link>
        <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="sheet-small">
          {business.instagramHandle}
          <span className="sr-only"> on Instagram (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
