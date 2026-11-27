import Link from "next/link";
import { business, hasDemoContent, site } from "@/lib/content";
import { NAV } from "@/lib/nav";
import { DEMO_NOTE_ID, Demo } from "@/components/Demo";
import { DoubleRule, Diamond, Pendant } from "@/components/graphic/Kit";

/**
 * The footer: the burgundy plaster wall with one pendant hanging from its top
 * edge, the giant gold ŚOLE wordmark and the tagline, the address and hours in
 * a double gold frame, the pages, the family of cafés and the demo note.
 */
export function Footer() {
  return (
    <footer className="footer plaster on-dark" data-testid="footer">
      <Pendant rod={78} width={64} className="footer-pendant" />
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="mark mark-wordmark footer-wordmark" role="img" aria-label={business.name} data-testid="footer-wordmark" />
          <p className="caps footer-tagline">{site.footer.tagline}</p>
          <Diamond width={220} />
        </div>

        <div className="footer-grid">
          <nav className="footer-nav" aria-label="Explore">
            <h2 className="caps caps--gold">Explore</h2>
            <ul>
              {NAV.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label === "Society" ? "The ŚOLE Society" : link.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/book/?type=function" data-testid="footer-functions">
                  {site.footer.functions}
                </Link>
              </li>
            </ul>
          </nav>

          <DoubleRule tone="wall" className="footer-card" data-testid="footer-visit">
            <h2 className="caps caps--gold">Visit</h2>
            <p className="footer-place">{site.visit.title}</p>
            <p>
              <Demo demo={business.address.demo}>{business.address.value}</Demo>
            </p>
            <Diamond width={120} />
            <h2 className="caps caps--gold">Hours</h2>
            <ul className="footer-hours">
              {business.hours.value.map((row) => (
                <li key={row.days}>
                  <span>{row.days}</span>
                  <Demo demo={business.hours.demo}>
                    {row.open} – {row.close}
                  </Demo>
                </li>
              ))}
            </ul>
          </DoubleRule>

          <div className="footer-follow">
            <h2 className="caps caps--gold">Follow</h2>
            <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="text-link">
              {business.instagramHandle}
              <span className="sr-only"> on Instagram (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <p className="footer-family">{site.footer.family}</p>
        {hasDemoContent && (
          <p className="note footer-demo" data-testid="footer-demo-note">
            {site.footer.demoNote}
          </p>
        )}
        <p id={DEMO_NOTE_ID} className="sr-only">
          Sample information
        </p>
      </div>
    </footer>
  );
}
