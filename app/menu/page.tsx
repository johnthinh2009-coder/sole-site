import type { Metadata } from "next";
import Link from "next/link";
import { business, menu, menuIsDemo, opening, signatures, site } from "@/lib/content";
import { SiteHeader } from "@/components/SiteHeader";
import { MenuApp } from "@/components/MenuApp";
import { IconArrowUpRight } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Menu",
  description: `${site.menu.sub} at ${business.fullName}, ${business.suburb.value}.`,
  alternates: { canonical: "/menu/" },
};

export default function MenuPage() {
  return (
    <main>
      <SiteHeader tone="paper" />
      <header className="mhead container">
        <div>
          <h1 className="page-title">{site.menu.title}</h1>
          <p className="caps caps--gold mhead-sub">{site.menu.sub}</p>
          {opening.menuPreview && (
            <p className="mhead-preview" data-testid="menu-preview">
              {opening.menuPreview}
            </p>
          )}
          {menuIsDemo && (
            <p className="note mhead-note" data-testid="menu-demo-note">
              {site.menu.demoNote}
            </p>
          )}
        </div>
        {business.orderUrl && (
          <a href={business.orderUrl} target="_blank" rel="noreferrer" className="btn btn-primary" data-testid="order-link">
            Order online <IconArrowUpRight size={15} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </header>

      <MenuApp groups={menu} signatures={signatures} />

      {/* functions & catering */}
      <aside className="container mhost" aria-label="Functions and catering">
        <Link href="/book/?type=function" className="mhost-link frame" data-testid="menu-functions">
          <span className="mhost-q">{site.menu.hostQuestion}</span>
          <span className="mhost-a">
            {site.menu.hostAnswer} <span aria-hidden="true">&rarr;</span>
          </span>
        </Link>
      </aside>

      {menuIsDemo && <p className="container note mnote">{site.menu.demoNote}{opening.shop && " The cart on this site is a demo: nothing is ordered or charged."}</p>}
    </main>
  );
}
