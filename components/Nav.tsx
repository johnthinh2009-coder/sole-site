"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { business, opening, site } from "@/lib/content";
import { NAV_LEFT, NAV_RIGHT, NAV_SHEET } from "@/lib/nav";
import { useSession } from "@/lib/auth";
import { AccountMenu } from "@/components/AccountMenu";
import { CartButton } from "@/components/CartButton";
import { Arch } from "@/components/graphic/Arch";

const isCurrent = (pathname: string, href: string) => pathname === href || pathname === href.slice(0, -1);

/**
 * ŚOLE's own top bar: slim ivory paper with a hairline gold rule under it, the
 * wordmark in the middle, Menu · Book · Society on the left and About · Visit
 * on the right, then Sign in and the cart. It slides away while you scroll down
 * and comes back as soon as you scroll up. On phones: the wordmark and a
 * "Menu" button that opens the burgundy sheet of arches.
 */
export function Nav() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  // over the home hero, at the very top, the bar is see-through (the cups run up behind it, as in the video)
  const [top, setTop] = useState(true);
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setHidden(false);
  }

  // hide on the way down, show on the way up: one passive listener, state only changes at a turn
  useEffect(() => {
    let last = window.scrollY;
    let down = false;
    const onScroll = () => {
      const y = window.scrollY;
      setTop(y < 12);
      const delta = y - last;
      if (Math.abs(delta) < 6) return;
      const next = delta > 0 && y > 140;
      if (next !== down) {
        down = next;
        setHidden(next);
      }
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className="nav" data-hidden={(hidden && !open) || undefined} data-clear={(top && pathname === "/") || undefined} data-testid="site-nav">
        <div className="nav-inner">
          <nav className="nav-links nav-links--left" aria-label="Main">
            {NAV_LEFT.map(({ href, label }) => (
              <Link key={href} href={href} className="nav-link" aria-current={isCurrent(pathname, href) ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
          <Link href="/" className="nav-logo" aria-label={`${business.fullName}: home`} data-testid="nav-logo">
            <span className="mark mark-wordmark" />
          </Link>
          <div className="nav-end">
            <nav className="nav-links" aria-label="More">
              {NAV_RIGHT.map(({ href, label }) => (
                <Link key={href} href={href} className="nav-link" aria-current={isCurrent(pathname, href) ? "page" : undefined}>
                  {label}
                </Link>
              ))}
            </nav>
            <span className="nav-tools">
              <AccountMenu />
              {opening.shop && <CartButton />}
            </span>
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

/** Phones: a full-screen sheet on the burgundy wall, each page in its own arch. A tap lights the arch, then goes. */
function Sheet({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const session = useSession();
  const [going, setGoing] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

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
      window.clearTimeout(timer.current);
      lastFocus?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  const go = (event: React.MouseEvent, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (going) return;
    setGoing(href);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(() => {
      if (isCurrent(pathname, href)) onClose();
      else router.push(href);
    }, reduced ? 0 : 520);
  };

  const links = [...NAV_SHEET, session ? { href: "/account/", label: "Account" } : { href: "/login/", label: "Sign in" }];
  return (
    <div className="sheet plaster on-dark" id="nav-sheet" role="dialog" aria-modal="true" aria-label="Menu" ref={ref} data-testid="nav-sheet">
      <div className="sheet-top">
        <span className="mark mark-wordmark sheet-mark" aria-hidden="true" />
        <button type="button" className="sheet-close" onClick={onClose}>
          Close
        </button>
      </div>
      <ul className="sheet-arches">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className="sheet-link" onClick={(event) => go(event, href)} aria-current={isCurrent(pathname, href) ? "page" : undefined}>
              <Arch ratio={0.78} lit={isCurrent(pathname, href)} running={going === href} className="sheet-arch" overlay={<span className="sheet-label">{label}</span>} />
            </Link>
          </li>
        ))}
      </ul>
      <div className="sheet-foot">
        <Link href="/book/?type=function" className="arrow-link" onClick={(event) => go(event, "/book/?type=function")}>
          {site.footer.functions}
        </Link>
        <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="sheet-ig">
          {business.instagramHandle}
          <span className="sr-only"> on Instagram (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
