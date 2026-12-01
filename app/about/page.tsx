import "./about.css";
import type { Metadata } from "next";
import { business, moments, site } from "@/lib/content";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "About",
  description: business.story.paragraphs[0],
  alternates: { canonical: "/about/" },
};

/**
 * About: the condensed opening (the headline split over two lines, an image
 * pill, the first lines of the story beside it); an asymmetric photo mosaic;
 * the journey of ŚOLE as an editorial column with a pull quote; a burgundy band
 * for the four moments of the day; a row of details; and the close.
 */
export default function AboutPage() {
  const [first, second, third, fourth] = business.story.paragraphs;
  const [lineA, lineB] = site.hero.headline.replace(/\.$/, "").split(", ");
  return (
    <main className="ab" id="main-content" tabIndex={-1}>
      <header className="split-head split-head--stack container ab-open" data-testid="about-hero">
        <div>
          <p className="label">{business.story.headline}</p>
          <h1 className="cond cond-xl ab-title">
            <span className="ab-line">
              {lineA} <span className="ab-photo-placeholder ab-photo-pill" aria-hidden="true" />
            </span>{" "}
            <span className="ab-line tone-sand">{lineB}</span>
          </h1>
        </div>
        <p className="split-intro ab-lead">{first}</p>
      </header>

      {/* the mosaic: one large, one tall, offset */}
      <section className="ab-mosaic container" aria-label="The café" data-testid="about-mosaic">
        <div className="ab-mosaic-big ab-photo-placeholder" aria-hidden="true" />
        <div className="ab-mosaic-tall ab-photo-placeholder" aria-hidden="true" />
      </section>

      <article className="ab-story container" aria-label="Our story" data-testid="about-story">
        <h2 className="cond cond-l ab-story-title">{site.about.title}</h2>
        <div className="ab-text">
          <p>{second}</p>
          <blockquote className="ab-quote">
            <p>{site.about.quote}</p>
          </blockquote>
          <p>{third}</p>
          <p>{fourth}</p>
          <p className="ab-closing">{business.story.closing}</p>
          <p className="ab-signoff">{site.about.signoff}</p>
        </div>
      </article>

      {/* the burgundy band: the four moments of the day */}
      <section className="ab-band on-dark" aria-label="Coffee, brunch, deli and bar" data-testid="about-band">
        <ul className="container ab-band-row">
          {moments.map((moment) => {
            return (
              <li key={moment.key} className="ab-band-col">
                <h3 className="cond ab-band-title">{moment.label.split(" · ")[1]}</h3>
                <p>{moment.line}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="ab-details container" aria-label="Details from the café" data-testid="about-grid">
        {site.about.captions.slice(1, 4).map((caption) => (
          <figure key={caption} className="ab-detail">
            <div className="ab-photo-placeholder ab-detail-photo" aria-hidden="true" />
            <figcaption className="label">{caption}</figcaption>
          </figure>
        ))}
      </section>

      <section className="ab-close container" aria-labelledby="ab-close-title">
        <h2 id="ab-close-title" className="cond cond-xl ab-close-title">
          {site.about.close.replace(/\.$/, "")}
        </h2>
        <div className="ab-close-ctas">
          <Button href="/visit/">
            Visit
          </Button>
          <Button variant="secondary" href="/book/">
            Book a table
          </Button>
        </div>
      </section>
    </main>
  );
}
