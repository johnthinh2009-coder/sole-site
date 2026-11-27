"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/lib/nav";

/** The pages, in wide-tracked small caps. The current page carries a thin gold rule. */
export function NavLinks() {
  const pathname = usePathname();
  const isCurrent = (href: string) => pathname === href || pathname === href.slice(0, -1);
  return (
    <nav className="nav" aria-label="Main">
      {NAV.map(({ href, label }) => (
        <Link key={href} href={href} className="nav-item" aria-current={isCurrent(href) ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
