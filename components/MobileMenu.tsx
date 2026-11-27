"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/lib/content";
import { IconClose } from "@/components/Icons";

const links = [
  ["Menu", "/menu/"],
  ["Book a table", "/book/"],
  ["The ŚOLE Society", "/society/"],
  ["About", "/about/"],
  ["Visit", "/visit/"],
  [site.footer.functions, "/book/?type=function"],
] as const;

/** Phones: one menu button instead of the nav row; it opens a plain list of the pages. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="mobile-menu">
      <button type="button" className="icon-btn menu-btn" aria-expanded={open} aria-controls="mobile-menu-panel" onClick={() => setOpen((v) => !v)} data-testid="menu-button">
        {open ? <IconClose size={20} /> : <span className="menu-btn-lines" aria-hidden="true" />}
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
      </button>
      {open && (
        <nav id="mobile-menu-panel" className="mobile-menu-panel" aria-label="Main">
          <ul>
            {links.map(([label, href]) => (
              <li key={href}>
                <Link href={href} aria-current={pathname === href || pathname === href.slice(0, -1) ? "page" : undefined} onClick={() => setOpen(false)}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
