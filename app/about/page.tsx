import type { Metadata } from "next";
import Link from "next/link";
import { business, image, site } from "@/lib/content";
import { SiteHeader } from "@/components/SiteHeader";
import { AboutOpening } from "@/components/AboutOpening";

export const metadata: Metadata = {
  title: "About",
  description: business.story.paragraphs[0],
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  const [first, second, third, fourth] = business.story.paragraphs;
  return (
    <main>
      <SiteHeader tone="wall" />
      <AboutOpening image={image(site.about.image)} kicker={site.kicker} title={site.about.title} />

      {/* the story, as an editorial spread */}
      <section className="about-story container" aria-label="Our story" data-testid="about-story">
        <div className="about-cols">
          <p className="about-lead">{first}</p>
          <p>{second}</p>
        </div>
        <blockquote className="about-quote">
          <span className="diamond-rule" aria-hidden="true">
            <i />
          </span>
          <p>{site.about.quote}</p>
          <span className="diamond-rule" aria-hidden="true">
            <i />
          </span>
        </blockquote>
        <div className="about-cols">
          <p>{third}</p>
          <p>{fourth}</p>
        </div>
        <p className="about-closing">{business.story.closing}</p>
        <p className="about-signoff">{site.story.signoff}</p>
      </section>

      <section className="about-end on-dark" aria-labelledby="about-end-title">
        <div className="container">
          <h2 id="about-end-title" className="display about-end-title">
            {site.about.ending}
          </h2>
          <div className="about-end-ctas">
            <Link href="/book/" className="btn btn-ivory">
              Book a table
            </Link>
            <a href={business.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-gold" data-testid="about-directions">
              Get directions<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
