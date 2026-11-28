import Link from "next/link";
import { business, hasDemoContent, site } from "@/lib/content";
import { NAV } from "@/lib/nav";
import { DEMO_NOTE_ID, Demo } from "@/components/Demo";

/**
 * The footer: a burgundy band with a huge condensed ŚOLE in sand, then the
 * address and hours (flagged while they are samples), the pages, Instagram,
 * the family line and the demo note.
 */
export function Footer() {
  return (
    <footer className="footer on-dark" data-testid="footer">
      <div className="container footer-inner">
        <p className="footer-giant cond" role="img" aria-label={business.name} data-testid="footer-wordmark">
          {business.name}
        </p>
        <div className="footer-grid">
          <div data-testid="footer-visit" className="footer-col">
            <h2 className="footer-h">Visit</h2>
            <p>{site.visit.title}</p>
            <p>
              <Demo demo={business.address.demo}>{business.address.value}</Demo>
            </p>
          </div>
          <div className="footer-col">
            <h2 className="footer-h">Hours</h2>
            <ul className="footer-hours">
              {business.hours.value.map((row) => (
                <li key={row.days}>
                  <span>{row.days}</span>{" "}
                  <Demo demo={business.hours.demo}>
                    {row.open} – {row.close}
                  </Demo>
                </li>
              ))}
            </ul>
          </div>
          <nav className="footer-col footer-nav" aria-label="Explore">
            <h2 className="footer-h">Explore</h2>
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
          <div className="footer-col">
            <h2 className="footer-h">Follow</h2>
            <a href={business.instagramUrl} target="_blank" rel="noreferrer">
              {business.instagramHandle}
              <span className="sr-only"> on Instagram (opens in a new tab)</span>
            </a>
          </div>
        </div>
        <div className="footer-base">
          <p className="footer-family">{site.footer.family}</p>
          {hasDemoContent && (
            <p className="footer-demo" data-testid="footer-demo-note">
              {site.footer.demoNote}
            </p>
          )}
        </div>
        <p id={DEMO_NOTE_ID} className="sr-only">
          Sample information
        </p>
      </div>
    </footer>
  );
}
