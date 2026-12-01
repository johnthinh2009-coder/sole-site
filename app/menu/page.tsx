import "./menu.css";
import type { Metadata } from "next";
import { preload } from "react-dom";
import { business, menu, menuIsDemo, opening, site } from "@/lib/content";
import { MenuApp } from "@/components/MenuApp";
import { Button } from "@/components/Button";
import { IconArrowUpRight } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Menu",
  description: `${site.menu.sub} at ${business.fullName}, ${business.suburb.value}.`,
  alternates: { canonical: "/menu/" },
};

export default function MenuPage() {
  preload("/material/bookcloth.png", { as: "image" });
  preload("/material/paper.png", { as: "image" });
  return (
    <main className="mpage" id="main-content" tabIndex={-1} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: `
        (() => {
          const shell = document.currentScript.parentElement;
          const params = new URLSearchParams(location.search);
          if (location.hash.length < 2 && !["cat", "item", "q"].some(key => params.get(key))) return;
          shell.dataset.menuPending = "";
          setTimeout(() => delete shell.dataset.menuPending, 1800);
        })();
      ` }} />
      <header className="menu-intro container">
        <p className="bistro-kicker">ŚOLE Coffee House &amp; Bar</p>
        <h1>Our menu</h1>
        <p>Coffee, breakfast, artisan focaccias and something to share.</p>
        {opening.menuPreview && <p className="note" data-testid="menu-preview">{opening.menuPreview}</p>}
        {menuIsDemo && <p className="note" data-testid="menu-demo-note">{site.menu.demoNote}</p>}
        {business.orderUrl && (
          <Button external href={business.orderUrl} target="_blank" rel="noreferrer" data-testid="order-link">
            Order online <IconArrowUpRight size={15} />
            <span className="sr-only"> (opens in a new tab)</span>
          </Button>
        )}
      </header>
      <MenuApp groups={menu} />
      <aside className="menu-host container" aria-label="Functions">
        <div>
          <h2>Functions</h2>
          <p>Host your next gathering at ŚOLE.</p>
        </div>
        <Button href="/book/?type=function" variant="secondary" data-testid="menu-host">Plan a gathering</Button>
      </aside>
    </main>
  );
}
