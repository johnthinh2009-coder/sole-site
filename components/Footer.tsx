import Link from "next/link";
import { business, hasDemoContent, site } from "@/lib/content";
import { DEMO_NOTE_ID, Demo } from "@/components/Demo";
import { NAV } from "@/lib/nav";

/** The pleated glass pendant from the venue: a brass rod and a ribbed shade. Decoration only. */
function Pendant() {
  const pleats = Array.from({ length: 11 }, (_, i) => i);
  return (
    <svg className="footer-pendant" viewBox="0 0 60 96" width="60" height="96" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1">
      <path d="M30 0v42" />
      <path d="M27 42h6v5h-6z" />
      <path d="M12 47h36c7 4 10 13 10 24 0 6-5 11-13 13H15C7 82 2 77 2 71c0-11 3-20 10-24z" />
      {pleats.map((i) => {
        const t = (i + 1) / 12;
        const top = 12 + 36 * t;
        const mid = 2 + 56 * t;
        const bottom = 15 + 30 * t;
        return <path key={i} d={`M${top.toFixed(1)} 47Q${mid.toFixed(1)} 66 ${bottom.toFixed(1)} 84`} strokeWidth="0.6" opacity="0.7" />;
      })}
    </svg>
  );
}

/**
 * The footer: the burgundy wall, a double gold rule frame, and the giant gold
 * ŚOLE wordmark as the focal point. Explore and Visit columns, the family of
 * cafés (text only), and the demo note in small grey text.
 */
export function Footer() {
  return (
    <footer className="footer on-dark" data-testid="footer">
      <div className="footer-frame frame frame--dark">
        <Pendant />
        <div className="footer-brand">
          <span className="mark mark-wordmark footer-wordmark" role="img" aria-label={business.name} data-testid="footer-wordmark" />
          <p className="caps footer-tagline">{site.footer.tagline}</p>
          <span className="diamond-rule" aria-hidden="true">
            <i />
          </span>
        </div>

        <div className="footer-cols">
          <nav aria-label="Explore">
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
          <div>
            <h2 className="caps caps--gold">Visit</h2>
            <ul>
              <li>{site.visit.title}</li>
              <li>
                <Demo demo={business.address.demo}>{business.address.value}</Demo>
              </li>
              {business.hours.value.map((row) => (
                <li key={row.days}>
                  <Demo demo={business.hours.demo}>
                    {row.days}: {row.open} – {row.close}
                  </Demo>
                </li>
              ))}
              <li>
                <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="text-link">
                  {business.instagramHandle}
                  <span className="sr-only"> on Instagram (opens in a new tab)</span>
                </a>
              </li>
            </ul>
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
