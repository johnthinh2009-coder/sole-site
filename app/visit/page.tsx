import "./visit.css";
import type { Metadata } from "next";
import { business, findUs, opening, site } from "@/lib/content";
import { Demo } from "@/components/Demo";
import { MapPanel } from "@/components/MapPanel";
import { DoubleRule, Diamond } from "@/components/graphic/Kit";
import { IconInstagram } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Visit",
  description: `Find ${business.fullName} in ${business.suburb.value}.`,
  alternates: { canonical: "/visit/" },
};

/** Visit: the map in an arch window on the burgundy wall, the address and hours on an ivory poster beside it. */
export default function VisitPage() {
  const telHref = `tel:${business.phone.value.replace(/\s+/g, "")}`;
  return (
    <main className="vs plaster on-dark">
      <section className="vs-wall container" aria-labelledby="visit-title">
        <MapPanel embedUrl={business.mapsEmbedUrl} label={site.visit.title} note={business.mapsQuery.demo ? "Shows the suburb until the street address is confirmed." : undefined} />

        <DoubleRule className="vs-card paper" inset={12} data-testid="visit-card">
          <p className="caps caps--gold">Visit</p>
          <h1 id="visit-title" className="vs-title display">
            {site.visit.title}
          </h1>
          {opening.visitNotice && (
            <p className="vs-opening" data-testid="visit-opening">
              {site.visit.opening}{" "}
              <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="text-link vs-ig">
                <IconInstagram size={15} />
                {business.instagramHandle}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          )}
          <Diamond width={180} />
          <dl className="vs-facts">
            <div>
              <dt className="caps caps--gold">Address</dt>
              <dd data-testid="visit-address">
                <Demo demo={business.address.demo}>{business.address.value}</Demo>
              </dd>
            </div>
            <div>
              <dt className="caps caps--gold">Hours</dt>
              <dd data-testid="visit-hours">
                {business.hours.value.map((row) => (
                  <span key={row.days} className="vs-row">
                    <span>{row.days}</span>
                    <Demo demo={business.hours.demo}>
                      {row.open} – {row.close}
                    </Demo>
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="caps caps--gold">Contact</dt>
              <dd>
                {/* no tel: or mailto: links while these are placeholders */}
                <span className="vs-row" data-testid="visit-phone">
                  <span>Phone</span>
                  {business.phone.demo ? <Demo demo>{business.phone.value}</Demo> : <a href={telHref}>{business.phone.value}</a>}
                </span>
                <span className="vs-row" data-testid="visit-email">
                  <span>Email</span>
                  {business.email.demo ? <Demo demo>{business.email.value}</Demo> : <a href={`mailto:${business.email.value}`}>{business.email.value}</a>}
                </span>
              </dd>
            </div>
          </dl>
          <a href={business.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-primary" data-testid="visit-directions">
            Get directions<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <p className="note">Sample address, hours and contact details: the real ones will replace them before launch.</p>
        </DoubleRule>
      </section>

      <section className="vs-find container" aria-labelledby="find-title" data-testid="visit-find">
        <h2 id="find-title" className="caps vs-find-title">
          How to find us
        </h2>
        <ol className="vs-find-lines">
          {findUs.value.map((line) => (
            <li key={line}>
              <Demo demo={findUs.demo}>{line}</Demo>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
