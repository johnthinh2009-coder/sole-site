import Link from "next/link";
import { business, heroPacks, image, site } from "@/lib/content";
import { preloadImage } from "@/lib/preload";
import { SiteHeader } from "@/components/SiteHeader";
import { BEAN_SIZES, Intro } from "@/components/Intro";
import { Hero, type HeroBit } from "@/components/Hero";
import { Picture } from "@/components/Picture";
import { Demo } from "@/components/Demo";

/** Beans, rosemary and açaí around the group: left / top / size in % of the stage, never over the text. */
const bits: HeroBit[] = [
  { image: image("bit-bean-1"), left: 5.5, top: 81, size: 6, turn: -18, depth: 0.9, phone: true },
  { image: image("bit-rosemary-1"), left: 30.5, top: 5, size: 8.2, turn: 24, depth: 0.3, phone: false },
  { image: image("bit-bean-3"), left: 34.5, top: 25, size: 4, turn: 32, depth: 0.25, phone: true },
  { image: image("bit-acai"), left: 94.2, top: 55, size: 5.6, turn: 0, depth: 0.7, phone: false },
  { image: image("bit-bean-2"), left: 77, top: 93, size: 5, turn: -8, depth: 1, phone: true },
  { image: image("bit-rosemary-2"), left: 62, top: 87, size: 8.6, turn: -12, depth: 0.95, phone: false },
  { image: image("bit-bean-1"), left: 91, top: 3, size: 3.6, turn: 140, depth: 0.2, phone: false },
];

export default function HomePage() {
  // the hero packaging is what the page opens on: fetch it before the CSS has even been parsed
  // the intro bean is the very first thing painted on a first visit
  preloadImage(image("intro-bean"), BEAN_SIZES);
  for (const pack of heroPacks) preloadImage(pack.image, "(max-width: 767px) 31vw, (max-width: 1100px) 26vw, 265px");

  return (
    <main>
      <Intro bean={image("intro-bean")} />
      <SiteHeader tone="paper" />
      <Hero kicker={site.kicker} headline={site.hero.headline} accent={site.hero.accent} ctas={site.hero.ctas} packs={heroPacks} bits={bits} />

      {/* the story: their poster, on the burgundy wall, beside the lit arch */}
      <section className="story on-dark" aria-labelledby="story-title" data-testid="home-story">
        <div className="container story-inner">
          <div className="story-card frame">
            <h2 id="story-title" className="display story-title">
              {site.story.title}
            </h2>
            <span className="diamond-rule" aria-hidden="true">
              <i />
            </span>
            <div className="story-text">
              {business.story.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className="story-signoff">{site.story.signoff}</p>
          </div>
          <div className="story-arch arch arch--lit">
            <Picture image={image(site.story.image)} sizes="(max-width: 899px) 240px, 290px" />
          </div>
        </div>
      </section>

      {/* three ways in */}
      <section className="entries container" aria-label="Explore ŚOLE" data-testid="home-entries">
        <ul className="entries-list">
          {site.entries.map((entry) => (
            <li key={entry.href}>
              <Link href={entry.href} className="entry">
                <span className="entry-title">{entry.title}</span>
                <span className="entry-line">{entry.line}</span>
                <span className="entry-arch" aria-hidden="true">
                  <svg className="entry-arrow" width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M0 6h16M11 1l5 5-5 5" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* hours and location */}
      <section className="strip container" aria-label="Hours and location" data-testid="home-visit">
        <div className="strip-inner frame">
          <div>
            <h2 className="caps caps--gold">Find us</h2>
            <p className="strip-big">{site.visit.title}</p>
            <p>
              <Demo demo={business.address.demo}>{business.address.value}</Demo>
            </p>
          </div>
          <div>
            <h2 className="caps caps--gold">Hours</h2>
            {business.hours.value.map((row) => (
              <p key={row.days}>
                <Demo demo={business.hours.demo}>
                  {row.days}: {row.open} – {row.close}
                </Demo>
              </p>
            ))}
            {business.hours.demo && <p className="note">Sample hours.</p>}
          </div>
          <div>
            <h2 className="caps caps--gold">Opening</h2>
            <p>{site.visit.opening}</p>
            <Link href="/visit/" className="btn btn-ghost">
              Visit
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
