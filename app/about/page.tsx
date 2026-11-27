import "./about.css";
import type { Metadata } from "next";
import Link from "next/link";
import { business, image, site } from "@/lib/content";
import { preloadImage } from "@/lib/preload";
import { Picture } from "@/components/Picture";
import { Diamond } from "@/components/graphic/Kit";

export const metadata: Metadata = {
  title: "About",
  description: business.story.paragraphs[0],
  alternates: { canonical: "/about/" },
};

const HERO_SIZES = "100vw";

/**
 * About, as an editorial spread: the venue full-bleed with a giant ŚOLE
 * wordmark across its calm top third; the journey of ŚOLE set with a drop cap,
 * a pull quote and ◆ dividers; a magazine grid of four details; and the close.
 */
export default function AboutPage() {
  const [first, second, third, fourth] = business.story.paragraphs;
  const land = image("about-hero-land");
  const port = image("about-hero-port");
  preloadImage(port, HERO_SIZES);
  const set = (img: typeof land, ext: string) => img.widths.map((w) => `${img.file}-${w}.${ext} ${w}w`).join(", ");
  const details = [
    { img: image("about-detail-pendant"), caption: site.about.captions[0], cls: "ab-tile--tall", sizes: "(max-width: 767px) 100vw, 40vw" },
    { img: image("about-detail-cups"), caption: site.about.captions[1], cls: "", sizes: "(max-width: 767px) 50vw, 28vw" },
    { img: image("about-detail-hands"), caption: site.about.captions[2], cls: "", sizes: "(max-width: 767px) 50vw, 28vw" },
    { img: image("about-detail-counter"), caption: site.about.captions[3], cls: "ab-tile--wide", sizes: "(max-width: 767px) 100vw, 58vw" },
  ];

  return (
    <main className="ab">
      <header className="ab-hero" data-testid="about-hero">
        <picture className="ab-hero-pic">
          <source media="(min-width: 768px)" type="image/avif" srcSet={set(land, "avif")} sizes={HERO_SIZES} />
          <source media="(min-width: 768px)" type="image/webp" srcSet={set(land, "webp")} sizes={HERO_SIZES} />
          <source type="image/avif" srcSet={set(port, "avif")} sizes={HERO_SIZES} />
          <source type="image/webp" srcSet={set(port, "webp")} sizes={HERO_SIZES} />
          <img src={`${land.file}-${land.widths[1]}.webp`} width={land.width} height={land.height} alt={land.alt} fetchPriority="high" decoding="async" />
        </picture>
        <span className="ab-hero-shade" />
        <div className="ab-hero-top">
          <h1 className="ab-hero-title">
            <span className="mark mark-wordmark ab-wordmark" role="img" aria-label={business.name} data-testid="about-wordmark" />
            <span className="sr-only">: {site.about.title}</span>
          </h1>
          <p className="caps ab-hero-kicker">{site.kicker}</p>
        </div>
      </header>

      <article className="ab-story container" aria-labelledby="story-title" data-testid="about-story">
        <h2 id="story-title" className="ab-story-title display">
          {site.about.title}
        </h2>
        <Diamond width={220} />
        <div className="ab-text">
          <p className="ab-lead">{first}</p>
          <p>{second}</p>
        </div>
        <blockquote className="ab-quote">
          <p>{site.about.quote}</p>
        </blockquote>
        <div className="ab-text">
          <p>{third}</p>
          <p>{fourth}</p>
        </div>
        <Diamond width={160} />
        <p className="ab-closing">{business.story.closing}</p>
        <p className="ab-signoff">{site.about.signoff}</p>
      </article>

      <section className="ab-grid container" aria-label="Details from the café" data-testid="about-grid">
        {details.map((detail) => (
          <figure key={detail.caption} className={`ab-tile ${detail.cls}`.trim()}>
            <Picture image={detail.img} sizes={detail.sizes} />
            <figcaption className="caps caps--gold">{detail.caption}</figcaption>
          </figure>
        ))}
      </section>

      <section className="ab-close plaster on-dark" aria-labelledby="ab-close-title">
        <h2 id="ab-close-title" className="display ab-close-title">
          {site.about.close}
        </h2>
        <div className="ab-close-ctas">
          <Link href="/visit/" className="btn btn-ivory">
            Visit
          </Link>
          <Link href="/book/" className="btn btn-gold">
            Book a table
          </Link>
        </div>
      </section>
    </main>
  );
}
