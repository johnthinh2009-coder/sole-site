import "./menu.css";
import type { Metadata } from "next";
import Link from "next/link";
import { business, menu, menuIsDemo, opening, site } from "@/lib/content";
import { MenuApp } from "@/components/MenuApp";
import { DoubleRule, Diamond } from "@/components/graphic/Kit";
import { IconArrowUpRight } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Menu",
  description: `${site.menu.sub} at ${business.fullName}, ${business.suburb.value}.`,
  alternates: { canonical: "/menu/" },
};

/** The menu: a wall of lit niches on the burgundy plaster, one dish in each. */
export default function MenuPage() {
  return (
    <main className="mpage">
      <header className="page-head container">
        <p className="caps caps--gold">{site.menu.kicker}</p>
        <h1 className="page-title">{site.menu.title}</h1>
        <Diamond width={220} />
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
        {business.orderUrl && (
          <a href={business.orderUrl} target="_blank" rel="noreferrer" className="btn btn-primary mhead-order" data-testid="order-link">
            Order online <IconArrowUpRight size={15} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </header>

      <MenuApp groups={menu} />

      <aside className="mhost plaster on-dark" aria-label="Functions and catering">
        <Link href="/book/?type=function" className="mhost-link paper" data-testid="menu-functions">
          <DoubleRule className="mhost-card" inset={8}>
            <span className="mhost-q">{site.menu.hostQuestion}</span>
            <span className="mhost-a">
              {site.menu.hostAnswer} <span aria-hidden="true">&rarr;</span>
            </span>
          </DoubleRule>
        </Link>
        {menuIsDemo && (
          <p className="note mnote">
            {site.menu.demoNote}
            {opening.shop && " The cart on this site is a demo: nothing is ordered or charged."}
          </p>
        )}
      </aside>
    </main>
  );
}
