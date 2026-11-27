import type { CSSProperties } from "react";
import Link from "next/link";
import { type ImageAsset, heroStills, image, opening, site } from "@/lib/content";
import { HeroMotion } from "@/components/home/HeroMotion";

/** the stage: the desktop frame (16:9) covers the hero; phones show the 4:5 frame under the nav */
export const STAGE = { phoneMax: 599, desktopSizes: "max(100vw, 177.8svh)", phoneSizes: "100vw" } as const;
const BEAN_SIZES = "(max-width: 1023px) 46vw, 40vw";

/**
 * The shards: where each settles (desktop x/y in vw/svh, phone px/py), how big
 * (svh), its turn, how far it follows the pointer, how soft it is (depth of
 * field), and where it flies to when the bean splits (bx/by from the centre).
 */
const SHARDS = [
  { n: 1, x: 21, y: 19, s: 5.6, r: -20, d: 0.9, b: 0, px: 9, py: 13, ps: 4.2, bx: -9, by: -17, po: 1 },
  { n: 2, x: 47, y: 86, s: 5.2, r: 16, d: 0.6, b: 2.5, px: 30, py: 58, ps: 3.6, bx: 12, by: 14, po: 1 },
  { n: 3, x: 68, y: 9, s: 4.6, r: 28, d: 1, b: 0, px: 64, py: 12, ps: 3.4, bx: 7, by: -21, po: 1 },
  { n: 4, x: 22, y: 52, s: 3.8, r: -12, d: 0.45, b: 3.5, px: 90, py: 50, ps: 3, bx: -12, by: 18, po: 1 },
  { n: 5, x: 91, y: 52, s: 4.2, r: 40, d: 0.8, b: 1.2, px: 45, py: 9, ps: 2.8, bx: 15, by: -4, po: 1 },
  { n: 6, x: 50, y: 7, s: 3, r: -35, d: 0.7, b: 4.5, px: 76, py: 59, ps: 2.6, bx: -4, by: -27, po: 0 },
  { n: 7, x: 71, y: 93, s: 3.6, r: 10, d: 0.4, b: 2, px: 6, py: 44, ps: 3, bx: -15, by: 4, po: 1 },
] as const;

function srcSet(img: ImageAsset, ext: string) {
  return img.widths.map((w) => `${img.file}-${w}.${ext} ${w}w`).join(", ");
}

function Img({ img, sizes, className, eager = false, high = false }: { img: ImageAsset; sizes: string; className?: string; eager?: boolean; high?: boolean }) {
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcSet(img, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(img, "webp")} sizes={sizes} />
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
 * The hero, after the Lounge video: a cream page dominated by a cluster of four
 * ŚOLE cups overlapping in a loose arc across the right of the screen (the
 * outer ones running off the top and right edges), small bean pieces in the
 * air, one bean half cropped at the left edge, and a compact headline at the
 * bottom left. The cups are the three.js scene (lib/cup/scene.ts): a still of it
 * paints first; on desktop the live scene takes over after the first move. The
 * intro (components/home/Intro.tsx) plays over exactly this, so it always ends here.
 */
export function Hero() {
  const [first, ...rest] = site.hero.headline.split(", ");
  const second = rest.join(", ");
  const [before, after] = second.split(site.hero.accent);
  const { desktop, phone } = heroStills;
  return (
    <section className="hero" id="hero" aria-labelledby="hero-title" data-testid="hero">
      <div className="hero-art" aria-hidden="true">
        {(["l", "r"] as const).map((side) => (
          <span key={side} className={`bean bean--${side}`}>
            <span className="par" style={{ ["--d" as string]: side === "l" ? 0.3 : 0.5 }}>
              <Img img={image(`bean-${side}`)} sizes={BEAN_SIZES} className="bean-img" eager />
            </span>
          </span>
        ))}

        <div className="hero-stage" data-testid="hero-cups">
          <div className="hero-lift">
            {desktop && phone && (
              <picture className="hero-still">
                <source media={`(max-width: ${STAGE.phoneMax}px)`} type="image/avif" srcSet={srcSet(phone, "avif")} sizes={STAGE.phoneSizes} />
                <source media={`(max-width: ${STAGE.phoneMax}px)`} type="image/webp" srcSet={srcSet(phone, "webp")} sizes={STAGE.phoneSizes} />
                <source type="image/avif" srcSet={srcSet(desktop, "avif")} sizes={STAGE.desktopSizes} />
                <source type="image/webp" srcSet={srcSet(desktop, "webp")} sizes={STAGE.desktopSizes} />
                <img src={`${desktop.file}-${desktop.widths[1]}.webp`} width={desktop.width} height={desktop.height} alt="" decoding="async" fetchPriority="high" draggable={false} />
              </picture>
            )}
          </div>
        </div>

        {SHARDS.map((shard) => (
          <span
            key={shard.n}
            className="shard"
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
                "--o": 1,
                "--po": shard.po,
                "--i": shard.n,
                "--blur": `${shard.b}px`,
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
        <p className="caps caps--gold hero-kicker">{site.kicker}</p>
        <h1 id="hero-title" className="display hero-title" data-testid="hero-title">
          <span className="hero-line">{first},</span>{" "}
          <span className="hero-line">
            {before.trim()} <em>{site.hero.accent}</em>
            {after}
          </span>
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
      <HeroMotion />
    </section>
  );
}
