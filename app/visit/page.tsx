import "./visit.css";
import type { Metadata } from "next";
import { business, clipImages, findUs, opening, site } from "@/lib/content";
import { Pill } from "@/components/graphic/Pill";
import { Demo } from "@/components/Demo";
import { MapPanel } from "@/components/MapPanel";
import { IconInstagram } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Visit",
  description: `Find ${business.fullName} in ${business.suburb.value}.`,
  alternates: { canonical: "/visit/" },
};

/** Visit: the condensed title with a pill, the map card, and the address and hours on an ivory ticket. */
export default function VisitPage() {
  // "Find us in St Clair." over two lines
  const words = site.about.close.replace(/\.$/, "").split(" ");
  const findTitle = [words.slice(0, 2).join(" "), words.slice(2).join(" ")];
  const telHref = `tel:${business.phone.value.replace(/\s+/g, "")}`;
  return (
    <main className="vs">
      <header className="split-head container">
        <div>
          <p className="label">Visit</p>
          <h1 id="visit-title" className="cond cond-xl vs-title">
            <span className="vs-line">
              {findTitle[0]} <Pill image={clipImages.pills.beans} eager />
            </span>{" "}
            <span className="vs-line tone-sand">{findTitle[1]}</span>
          </h1>
        </div>
        {opening.visitNotice && (
          <p className="split-intro vs-opening" data-testid="visit-opening">
            {site.visit.opening}{" "}
            <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="text-link vs-ig">
              <IconInstagram size={15} />
              {business.instagramHandle}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        )}
      </header>
      <section className="vs-wall container" aria-label="Map, address and hours">
        <MapPanel embedUrl={business.mapsEmbedUrl} label={site.visit.title} note={business.mapsQuery.demo ? "Shows the suburb until the street address is confirmed." : undefined} />

        <div className="vs-card" data-testid="visit-card">
          <div className="vs-card-top">
            <span className="vs-card-brand">ŚOLE</span>
            <span className="label">{site.visit.title}</span>
          </div>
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
        </div>
      </section>

      <section className="vs-find container" aria-labelledby="find-title" data-testid="visit-find">
        <h2 id="find-title" className="cond cond-l vs-find-title">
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
