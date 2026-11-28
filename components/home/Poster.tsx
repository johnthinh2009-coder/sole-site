import { business, opening } from "@/lib/content";
import { DoubleRule, Diamond, TornEdge } from "@/components/graphic/Kit";
import { Demo } from "@/components/Demo";
import { IconInstagram } from "@/components/Icons";

/**
 * The grand-opening poster, in their print style: an ivory card with a double
 * gold frame, a ◆ divider and centred serif type, on the burgundy plaster.
 * It follows the opening status: "Grand opening soon" with Instagram (no dates,
 * no freebies) until the doors are fully open, then "Now open in St Clair" with
 * the hours.
 */
export function Poster() {
  const poster = opening.poster;
  return (
    <section className="poster-wall plaster" aria-labelledby="poster-title" data-testid="grand-opening" data-kind={poster.kind}>
      <TornEdge side="bottom" color="var(--cream)" seed={11} className="poster-tear" />
      <div className="container">
        <DoubleRule className="poster paper" inset={12}>
          <p className="caps caps--gold">{business.fullName}</p>
          <h2 id="poster-title" className="display poster-title">
            {poster.title}
          </h2>
          <Diamond width={200} />
          {poster.kind === "soon" ? (
            <>
              <p className="poster-text">{poster.text}</p>
              <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="btn btn-primary" data-testid="grand-opening-instagram">
                <IconInstagram size={16} />
                {poster.cta}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          ) : (
            <ul className="poster-hours" data-testid="poster-hours">
              {business.hours.value.map((row) => (
                <li key={row.days}>
                  <span>{row.days}</span>
                  <Demo demo={business.hours.demo}>
                    {row.open} – {row.close}
                  </Demo>
                </li>
              ))}
            </ul>
          )}
        </DoubleRule>
      </div>
    </section>
  );
}
