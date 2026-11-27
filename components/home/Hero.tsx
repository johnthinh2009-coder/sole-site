import type { CSSProperties } from "react";
import Link from "next/link";
import { type ImageAsset, cupStill, image, opening, site } from "@/lib/content";
import { Fluted } from "@/components/graphic/Kit";
import { HeroMotion } from "@/components/home/HeroMotion";

/** the cup box (hero and still share its aspect: lib/cup/scene.ts CUP_ASPECT) */
export const CUP_SIZES = "(max-width: 1023px) 62vw, 34vw";
const BEAN_SIZES = "(max-width: 1023px) 46vw, 40vw";

/**
 * The shards: where each settles in the hero (desktop x/y in vw/svh, phone px/py),
 * how big (svh), its turn, how far it follows the pointer, and where it flies to
 * when the bean splits (bx/by from the centre). Some only fly in the intro (o: 0).
 */
const SHARDS = [
  { n: 1, x: 49, y: 21, s: 6.4, r: -20, d: 0.9, px: 11, py: 13, ps: 4.6, bx: -9, by: -17, o: 1, po: 1 },
  { n: 2, x: 88, y: 69, s: 7.4, r: 16, d: 0.6, px: 87, py: 41, ps: 5.6, bx: 12, by: 14, o: 1, po: 1 },
  { n: 3, x: 80, y: 15, s: 5.6, r: 28, d: 1, px: 80, py: 11, ps: 4.6, bx: 7, by: -21, o: 1, po: 1 },
  { n: 4, x: 53, y: 70, s: 6, r: -12, d: 0.5, px: 15, py: 40, ps: 4.8, bx: -12, by: 18, o: 0.95, po: 1 },
  { n: 5, x: 93, y: 33, s: 4.4, r: 40, d: 0.8, px: 92, py: 22, ps: 3.6, bx: 15, by: -4, o: 1, po: 0 },
  { n: 6, x: 61, y: 9, s: 4, r: -35, d: 0.7, px: 50, py: 8, ps: 3.4, bx: -4, by: -27, o: 0, po: 0 },
  { n: 7, x: 45, y: 46, s: 5, r: 10, d: 0.4, px: 50, py: 30, ps: 4, bx: -15, by: 4, o: 0, po: 0 },
] as const;

function Img({ img, sizes, className, eager = false, high = false }: { img: ImageAsset; sizes: string; className?: string; eager?: boolean; high?: boolean }) {
  const srcSet = (ext: string) => img.widths.map((w) => `${img.file}-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcSet("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet("webp")} sizes={sizes} />
      <img
        src={`${img.file}-${img.widths.at(-1)}.webp`}
        width={img.width}
        height={img.height}
        alt=""
        decoding="async"
        loading={eager ? "eager" : "lazy"}
        fetchPriority={high ? "high" : undefined}
        draggable={false}
      />
    </picture>
  );
}

/**
 * The hero: ivory paper, the kicker, the headline with *soul* in italic gold,
 * the opening status and the two buttons on the left; on the right the ŚOLE cup
 * on a strip of the white fluted counter, the two halves of the bean large and
 * soft behind it, a few shards in the air. The intro (components/home/Intro.tsx)
 * plays over exactly this, so it always ends here.
 */
export function Hero() {
  const [before, after] = site.hero.headline.split(site.hero.accent);
  return (
    <section className="hero" id="hero" aria-labelledby="hero-title" data-testid="hero">
      <Fluted className="hero-counter" />

      <div className="hero-art" aria-hidden="true">
        {(["l", "r"] as const).map((side) => (
          <span key={side} className={`bean bean--${side}`}>
            <span className="par" style={{ ["--d" as string]: side === "l" ? 0.35 : 0.5 }}>
              <Img img={image(`bean-${side}`)} sizes={BEAN_SIZES} className="bean-sharp" eager high />
              <Img img={image(`bean-${side}-soft`)} sizes={BEAN_SIZES} className="bean-soft" eager />
            </span>
          </span>
        ))}

        <div className="cup">
          <div className="cup-lift">
            <div className="cup-box" data-testid="hero-cup">
              <span className="cup-shadow" />
              {cupStill && <Img img={cupStill} sizes={CUP_SIZES} className="cup-still" eager high />}
            </div>
          </div>
        </div>

        {SHARDS.map((shard) => (
          <span
            key={shard.n}
            className="shard"
            data-hide={shard.o === 0 || undefined}
            data-phone-hide={shard.po === 0 || undefined}
            style={
              {
                "--x": shard.x,
                "--y": shard.y,
                "--s": shard.s,
                "--r": shard.r,
                "--px": shard.px,
                "--py": shard.py,
                "--ps": shard.ps,
                "--bx": shard.bx,
                "--by": shard.by,
                "--o": shard.o,
                "--po": shard.po,
                "--i": shard.n,
              } as CSSProperties
            }
          >
            <span className="par" style={{ ["--d" as string]: shard.d }}>
              <Img img={image(`shard-${shard.n}`)} sizes="96px" className="shard-img" eager />
            </span>
          </span>
        ))}
      </div>

      <div className="hero-copy">
        <div className="hero-copy-inner">
          <p className="caps caps--gold hero-kicker">{site.kicker}</p>
          <h1 id="hero-title" className="display hero-title" data-testid="hero-title">
            {before}
            <em>{site.hero.accent}</em>
            {after}
          </h1>
          <p className="hero-status" data-testid="hero-status">
            {opening.statusLine}
          </p>
          <div className="hero-ctas">
            {site.hero.ctas.map((cta, i) => (
              <Link key={cta.href} href={cta.href} className={`btn ${i === 0 ? "btn-primary" : "btn-ghost"}`}>
                {cta.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <HeroMotion />
    </section>
  );
}
