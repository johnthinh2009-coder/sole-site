"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { HeroPack, ImageAsset } from "@/lib/content";

/* ───────────── lettering: live text, placed on each item's blank print area ───────────── */

/** Cormorant Garamond SemiBold capitals: advance widths in em (close enough for spacing along an arc). */
const ADVANCE: Record<string, number> = { A: 0.68, B: 0.6, C: 0.66, D: 0.75, E: 0.57, F: 0.53, H: 0.78, I: 0.33, L: 0.53, N: 0.77, O: 0.76, R: 0.63, U: 0.73 };
const TRACK = 0.06;

type Arc = {
  /** centre of the lettering, in the picture's own pixels */
  cx: number;
  cy: number;
  /** radius of the cylinder (or bowl) at that height, and how far its level lines dip in the middle */
  radius: number;
  sag: number;
  size: number;
};

/**
 * A word wrapped around a cylinder seen from slightly above. Each letter takes
 * its true length along the surface, so on screen the word closes up towards
 * the edges exactly as print on a cup does: placed on the curve, turned to it,
 * and narrowed by the cosine of its angle.
 */
function ArcWord({ word, arc, shade }: { word: string; arc: Arc; shade?: (t: number) => string }) {
  const letters = [...word];
  const widths = letters.map((ch) => ((ADVANCE[ch] ?? 0.6) + TRACK) * arc.size);
  const total = widths.reduce((a, b) => a + b, 0);
  let run = 0;
  return (
    <>
      {letters.map((ch, i) => {
        const mid = run + widths[i] / 2;
        run += widths[i];
        const rad = (mid - total / 2) / arc.radius; // the angle round the cylinder, from its centre line
        const x = arc.cx + arc.radius * Math.sin(rad);
        const y = arc.cy - arc.sag * (1 - Math.cos(rad));
        const turn = (Math.atan((-arc.sag * Math.tan(rad)) / arc.radius) * 180) / Math.PI;
        const squeeze = Math.max(0.35, Math.cos(rad));
        return (
          <text key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(2)}) scale(${squeeze.toFixed(3)} 1)`} fontSize={arc.size} textAnchor="middle" fill={shade?.(mid / total - 0.5)}>
            {ch}
          </text>
        );
      })}
    </>
  );
}

const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
/** gold foil under a light from the upper left: brighter on the lit side of the cup, deeper in its shade */
const goldShade = (t: number) => {
  const k = Math.max(0, Math.min(1, t + 0.5));
  return `rgb(${lerp(214, 150, k)} ${lerp(180, 118, k)} ${lerp(124, 70, k)})`;
};

function Lettering({ pack }: { pack: HeroPack }) {
  const { width, height } = pack.image;
  const common = { className: `pack-ink pack-ink--${pack.key}`, viewBox: `0 0 ${VIEW[pack.key][0]} ${VIEW[pack.key][1]}`, "aria-hidden": true, width, height } as const;
  if (pack.key === "coffee") {
    return (
      <svg {...common}>
        <g filter="url(#print-tooth)">
          <ArcWord word={pack.label} arc={{ cx: 376, cy: 730, radius: 292, sag: 54, size: 150 }} shade={goldShade} />
        </g>
      </svg>
    );
  }
  if (pack.key === "bar") {
    return (
      <svg {...common}>
        <g filter="url(#print-tooth)">
          <ArcWord word={pack.label} arc={{ cx: 520, cy: 716, radius: 372, sag: 40, size: 196 }} />
        </g>
      </svg>
    );
  }
  if (pack.key === "brunch") {
    return (
      <svg {...common}>
        <text x="770" y="388" fontSize="98" textAnchor="middle" letterSpacing="5.9" transform="rotate(-0.6 770 388)" filter="url(#print-tooth)">
          {pack.label}
        </text>
      </svg>
    );
  }
  return (
    <svg {...common}>
      <text x="304" y="896" fontSize="182" textAnchor="middle" letterSpacing="11" transform="rotate(-1.4 304 896)" filter="url(#print-tooth)">
        {pack.label}
      </text>
    </svg>
  );
}

/** each picture's own pixel size (the trimmed source), which the lettering is placed in */
const VIEW: Record<HeroPack["key"], [number, number]> = { coffee: [762, 1238], brunch: [1385, 822], deli: [1069, 1735], bar: [1034, 1894] };

/* ───────────── where everything stands: one stage, one ground plane ───────────── */

/** left / bottom / width in % of the stage, a small turn, depth for the parallax (0 back … 1 front) */
const PLACE: Record<HeroPack["key"], { left: number; bottom: number; width: number; turn: number; depth: number; z: number; sizes: string }> = {
  coffee: { left: 4, bottom: 27, width: 27.5, turn: -3.5, depth: 0.35, z: 1, sizes: "(max-width: 767px) 26vw, (max-width: 1100px) 22vw, 220px" },
  bar: { left: 72, bottom: 24, width: 26, turn: 1.2, depth: 0.4, z: 1, sizes: "(max-width: 767px) 25vw, (max-width: 1100px) 21vw, 210px" },
  deli: { left: 41, bottom: 15, width: 33.5, turn: 2.4, depth: 0.65, z: 2, sizes: "(max-width: 767px) 31vw, (max-width: 1100px) 26vw, 265px" },
  brunch: { left: 15.5, bottom: 3, width: 44.5, turn: -2, depth: 1, z: 3, sizes: "(max-width: 767px) 42vw, (max-width: 1100px) 35vw, 355px" },
};

export type HeroBit = { image: ImageAsset; left: number; top: number; size: number; turn: number; depth: number; phone: boolean };

type Props = {
  kicker: string;
  headline: string;
  accent: string;
  ctas: Array<{ label: string; href: string }>;
  packs: HeroPack[];
  bits: HeroBit[];
};

const srcSet = (image: ImageAsset, ext: string) => image.widths.map((w) => `${image.file}-${w}.${ext} ${w}w`).join(", ");

/**
 * The hero, on ivory poster paper: the four packaging items stand together in
 * a loose arc, each with its word printed on (COFFEE, BRUNCH, DELI, BAR), a few
 * beans, rosemary sprigs and açaí berries lying around them, and the headline
 * bottom-left. Hovering an item lifts it and shows its line under the
 * headline; a click goes to that part of the menu.
 *
 * Motion is transform / opacity only. The pointer parallax runs in one rAF
 * loop that sleeps when the pointer rests, the hero is off screen or the tab
 * is hidden; phones get no parallax.
 */
export function Hero({ kicker, headline, accent, ctas, packs, bits }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const line = packs.find((pack) => pack.key === active)?.line ?? "";

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = window.innerWidth;
    let height = window.innerHeight;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let frame = 0;
    let visible = true;

    const tick = () => {
      frame = 0;
      x += (targetX - x) * 0.09;
      y += (targetY - y) * 0.09;
      stage.style.setProperty("--px", x.toFixed(3));
      stage.style.setProperty("--py", y.toFixed(3));
      if (Math.abs(targetX - x) > 0.002 || Math.abs(targetY - y) > 0.002) frame = window.requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame && visible && !document.hidden) frame = window.requestAnimationFrame(tick);
    };
    const onMove = (event: PointerEvent) => {
      if (!fine.matches || reduced.matches) return;
      targetX = (event.clientX / width - 0.5) * 2;
      targetY = (event.clientY / height - 0.5) * 2;
      wake();
    };
    // sizes are read on resize only, never inside the loop
    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      root.toggleAttribute("data-offscreen", !visible);
      if (!visible && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    observer.observe(root);
    const onVisibility = () => {
      if (document.hidden && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const [before, after] = headline.split(accent);
  // back to front, so nearer items are later in the tab order too
  const order: HeroPack["key"][] = ["coffee", "bar", "deli", "brunch"];
  const sorted = order.map((key) => packs.find((pack) => pack.key === key)).filter((pack): pack is HeroPack => Boolean(pack));

  return (
    <section ref={rootRef} className="hero paper" aria-labelledby="hero-title" data-testid="hero">
      {/* the paper tooth of the printed lettering: tiny pinholes where the ink didn't take */}
      <svg width="0" height="0" className="hero-defs" aria-hidden="true">
        <defs>
          <filter id="print-tooth" x="-2%" y="-2%" width="104%" height="104%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.1 1.9" result="holes" />
            <feComposite in="SourceGraphic" in2="holes" operator="in" />
          </filter>
        </defs>
      </svg>

      <div className="hero-inner container">
        <div className="hero-copy">
          <p className="caps caps--gold hero-kicker" data-testid="hero-kicker">
            {kicker}
          </p>
          <h1 id="hero-title" className="display hero-title" data-testid="hero-title">
            {before}
            <em>{accent}</em>
            {after}
          </h1>
          <p className="hero-line" aria-live="polite" data-testid="hero-line" data-on={line ? true : undefined}>
            {line}
          </p>
          <div className="hero-ctas">
            {ctas.map((cta, i) => (
              <Link key={cta.href} href={cta.href} className={`btn ${i === 0 ? "btn-primary" : "btn-ghost"}`}>
                {cta.label}
              </Link>
            ))}
          </div>
        </div>

        <div ref={stageRef} className="hero-stage" data-testid="hero-stage">
          {bits.map((bit, i) => (
            <span
              key={i}
              className="bit"
              data-phone={bit.phone || undefined}
              style={{ left: `${bit.left}%`, top: `${bit.top}%`, width: `${bit.size}%`, ["--depth" as string]: bit.depth, ["--turn" as string]: `${bit.turn}deg`, ["--i" as string]: i } as CSSProperties}
            >
              <span className="bit-drift">
                <picture>
                  <source type="image/avif" srcSet={srcSet(bit.image, "avif")} sizes="72px" />
                  <source type="image/webp" srcSet={srcSet(bit.image, "webp")} sizes="72px" />
                  <img src={`${bit.image.file}-${bit.image.widths[0]}.webp`} width={bit.image.width} height={bit.image.height} alt="" decoding="async" draggable={false} />
                </picture>
              </span>
            </span>
          ))}

          {sorted.map((pack, i) => {
            const place = PLACE[pack.key];
            return (
              <Link
                key={pack.key}
                href={pack.href}
                className="pack"
                data-pack={pack.key}
                data-testid={`pack-${pack.key}`}
                aria-label={`${pack.label[0]}${pack.label.slice(1).toLowerCase()}: ${pack.line} See it on the menu`}
                style={{ left: `${place.left}%`, bottom: `${place.bottom}%`, width: `${place.width}%`, zIndex: place.z, ["--depth" as string]: place.depth, ["--turn" as string]: `${place.turn}deg`, ["--i" as string]: i } as CSSProperties}
                onPointerEnter={() => setActive(pack.key)}
                onPointerLeave={() => setActive((current) => (current === pack.key ? null : current))}
                onFocus={() => setActive(pack.key)}
                onBlur={() => setActive((current) => (current === pack.key ? null : current))}
              >
                <span className="pack-par">
                  <span className="pack-float">
                    <span className="pack-lift">
                      <span className="pack-shadow" />
                      <picture>
                        <source type="image/avif" srcSet={srcSet(pack.image, "avif")} sizes={place.sizes} />
                        <source type="image/webp" srcSet={srcSet(pack.image, "webp")} sizes={place.sizes} />
                        <img
                          src={`${pack.image.file}-${pack.image.widths[1] ?? pack.image.widths[0]}.webp`}
                          width={pack.image.width}
                          height={pack.image.height}
                          alt={pack.image.alt}
                          fetchPriority="high"
                          decoding="async"
                          draggable={false}
                        />
                      </picture>
                      <Lettering pack={pack} />
                    </span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
