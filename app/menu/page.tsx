import "./menu.css";
import type { Metadata } from "next";
import Link from "next/link";
import { business, clipImages, menu, menuIsDemo, opening, site } from "@/lib/content";
import { MenuApp } from "@/components/MenuApp";
import { Pill } from "@/components/graphic/Pill";
import { Spotlight } from "@/components/graphic/Spotlight";
import { IconArrowUpRight } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Menu",
  description: `${site.menu.sub} at ${business.fullName}, ${business.suburb.value}.`,
  alternates: { canonical: "/menu/" },
};

/** The menu, on the dark gallery stage: the condensed title with two image pills, sticky category tabs, and each dish in its niche under its own light. */
export default function MenuPage() {
  const [first, second] = site.menu.title.toUpperCase().replace(".", "").split(" TO ");
  return (
    <Spotlight as="main" className="mpage">
      <header className="split-head container">
        <div>
          <p className="label">{site.menu.kicker}</p>
          <h1 className="cond mpage-title">
            <span className="mpage-line">
              {first} <Pill image={clipImages.pills.beans} eager /> <span className="tone-terra">to</span>
            </span>{" "}
            <span className="mpage-line">
              <Pill image={clipImages.pills.focaccia} eager /> <span className="tone-sand">{second}</span>
            </span>
          </h1>
        </div>
        <div className="split-intro">
          <p className="mpage-sub">{site.menu.sub}</p>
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
        </div>
      </header>

      <MenuApp groups={menu} />

      <aside className="mhost container" aria-label="Functions and catering">
        <Link href="/book/?type=function" className="mhost-link" data-testid="menu-functions">
          <span className="mhost-q">{site.menu.hostQuestion}</span>
          <span className="mhost-a cond">
            {site.menu.hostAnswer} <span aria-hidden="true">&rarr;</span>
          </span>
        </Link>
        {menuIsDemo && (
          <p className="note mnote">
            {site.menu.demoNote}
            {opening.shop && " The cart on this site is a demo: nothing is ordered or charged."}
          </p>
        )}
      </aside>
    </Spotlight>
  );
}
