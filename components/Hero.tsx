"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { HeroPack, ImageAsset } from "@/lib/content";
import { HERO_SIZES, type PackMotion, packPose, shadowPose } from "@/lib/float";

/* ───────────── lettering: live text, placed on each item's blank print area ───────────── */

/** Cormorant Garamond Bold capitals: advance widths in em (close enough for spacing along an arc). */
const ADVANCE: Record<string, number> = { A: 0.7, B: 0.62, C: 0.68, D: 0.77, E: 0.59, F: 0.55, H: 0.8, I: 0.34, L: 0.55, N: 0.79, O: 0.78, R: 0.65, U: 0.75 };

type Arc = {
  /** centre of the lettering, in the picture's own pixels */
  cx: number;
  cy: number;
  /** radius of the cylinder (or bowl) at that height, and how far its level lines dip in the middle */
  radius: number;
  sag: number;
  size: number;
  track: number;
};

/**
 * A word wrapped around a cylinder seen from slightly above. Each letter takes
 * its true length along the surface, so on screen the word closes up towards
 * the edges exactly as print on a cup does: placed on the curve, turned to it,
 * and narrowed by the cosine of its angle.
 */
function ArcWord({ word, arc, shade }: { word: string; arc: Arc; shade?: (t: number) => string }) {
  const letters = [...word];
  const widths = letters.map((ch) => ((ADVANCE[ch] ?? 0.62) + arc.track) * arc.size);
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
  return `rgb(${lerp(218, 150, k)} ${lerp(184, 118, k)} ${lerp(128, 70, k)})`;
};

/** each picture's own pixel size (the trimmed source), which the lettering is placed in */
const VIEW: Record<HeroPack["key"], [number, number]> = { coffee: [762, 1238], brunch: [1385, 822], deli: [1069, 1735], bar: [1034, 1722] };

function Lettering({ pack }: { pack: HeroPack }) {
  const [w, h] = VIEW[pack.key];
  const common = { className: `pack-ink pack-ink--${pack.key}`, viewBox: `0 0 ${w} ${h}`, "aria-hidden": true, width: w, height: h } as const;
  if (pack.key === "coffee") {
    return (
      <svg {...common}>
        <g filter="url(#print-tooth)">
          <ArcWord word={pack.label} arc={{ cx: 378, cy: 742, radius: 300, sag: 56, size: 170, track: 0.02 }} shade={goldShade} />
        </g>
      </svg>
    );
  }
  if (pack.key === "bar") {
    return (
      <svg {...common}>
        <g filter="url(#print-tooth)">
          <ArcWord word={pack.label} arc={{ cx: 520, cy: 748, radius: 380, sag: 42, size: 262, track: 0.05 }} />
        </g>
      </svg>
    );
  }
  if (pack.key === "brunch") {
    return (
      <svg {...common}>
        <text x="770" y="400" fontSize="106" textAnchor="middle" letterSpacing="2" transform="rotate(-0.6 770 400)" filter="url(#print-tooth)">
          {pack.label}
        </text>
      </svg>
    );
  }
  return (
    <svg {...common}>
      <text x="300" y="930" fontSize="238" textAnchor="middle" letterSpacing="8" transform="rotate(-1.4 300 930)" filter="url(#print-tooth)">
        {pack.label}
      </text>
    </svg>
  );
}

/* ───────────── the line-up: one row, each item at its own height and angle ───────────── */

/**
 * Where each item floats, in units of --u (1% of the shorter screen side, roughly):
 * x is its centre in % of the row, h its picture height, lift how high it floats
 * above the counter, turn its tilt, fp the width of its foot (for its shadow).
 * The order of the row is COFFEE, BRUNCH, DELI, BAR.
 */
const PLACE: Record<HeroPack["key"], PackMotion & { x: number; h: number; fp: number; phone: { x: number; bottom: number; lift: number } }> = {
  coffee: { x: 11, h: 38, lift: 9, turn: -9, depth: 0.55, period: 4.6, phase: 0, fp: 0.62, phone: { x: 27, bottom: 55, lift: 2.5 } },
  brunch: { x: 33, h: 17.8, lift: 34, turn: 7, depth: 0.85, period: 5.4, phase: 2.1, fp: 0.9, phone: { x: 71, bottom: 66, lift: 5 } },
  deli: { x: 56, h: 46, lift: 4, turn: -5, depth: 0.7, period: 4.2, phase: 4.0, fp: 0.78, phone: { x: 29, bottom: 0, lift: 1.5 } },
  bar: { x: 78, h: 58, lift: 7.5, turn: 10, depth: 0.4, period: 5.8, phase: 1.2, fp: 0.56, phone: { x: 72, bottom: 0, lift: 3 } },
};

export type HeroBit = { image: ImageAsset; left: number; top: number; size: number; turn: number; depth: number; phone: boolean };

type Props = {
  kicker: string;
  /** the small line above the kicker while the grand opening is still to come */
  notice: string | null;
  headline: string;
  accent: string;
  ctas: Array<{ label: string; href: string }>;
  packs: HeroPack[];
  bits: HeroBit[];
};

const srcSet = (image: ImageAsset, ext: string) => image.widths.map((w) => `${image.file}-${w}.${ext} ${w}w`).join(", ");

/**
 * The hero: the four packaging items float in one row over ŚOLE's white
 * fluted counter, each at its own height and angle, bobbing gently, each with
 * a soft shadow on the counter top that follows its height. The headline sits
 * bottom-left, just above the counter.
 *
 * After the tear they launch up from behind the counter. The pointer moves the
 * row a little by depth; hovering an item lifts it further and shows its line.
 * Scrolling the hero away lands all four on the counter (their shadows tighten
 * into contact shadows), and the story takes over.
 *
 * One rAF loop (lib/float does the maths) writes transforms and opacity only.
 * It runs while the hero is on screen and the tab is visible; sizes are read
 * on resize, the scroll position in a passive listener, never in the loop.
 * Phones: a 2×2 grid, no parallax, no landing, the bob stays.
 */
export function Hero({ kicker, notice, headline, accent, ctas, packs, bits }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const line = packs.find((pack) => pack.key === active)?.line ?? "";

  useEffect(() => {
    const root = rootRef.current;
    const scene = sceneRef.current;
    if (!root || !scene) return;
    const wide = window.matchMedia("(min-width: 768px)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const items = [...scene.querySelectorAll<HTMLElement>("[data-slot]")].map((slot) => {
      const key = slot.dataset.slot as HeroPack["key"];
      return {
        key,
        place: PLACE[key],
        move: slot.querySelector<HTMLElement>(".pack")!,
        shadows: [...slot.querySelectorAll<HTMLElement>(".sh")],
        hover: 0,
      };
    });
    const row = scene.querySelector<HTMLElement>(".hero-row")!;

    let u = 9;
    let height = window.innerHeight;
    let width = window.innerWidth;
    let scroll = window.scrollY;
    let pointerX = 0;
    let pointerY = 0;
    let px = 0;
    let py = 0;
    let frame = 0;
    let visible = true;
    let lastLand = -1;
    let phoneMode = false;

    const measure = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      // --u is a registered <length>, so it reads back in px
      const value = parseFloat(getComputedStyle(scene).getPropertyValue("--u"));
      u = Number.isFinite(value) && value > 0 ? value : Math.min(height / 100, width * 0.00625);
    };

    const tick = (now: number) => {
      frame = 0;
      const still = reduced.matches;
      const phone = !wide.matches;
      px += (pointerX - px) * 0.08;
      py += (pointerY - py) * 0.08;
      // the landing scrubs over the first 60% of a screen of scrolling; phones just fade
      const progress = Math.max(0, Math.min(1, scroll / (height * 0.6)));
      const land = phone ? 0 : progress;
      if (Math.abs(land - lastLand) > 0.004) {
        scene.dataset.land = land.toFixed(2);
        lastLand = land;
      }
      // phones: the bob and its shadow are CSS animations (compositor only); the loop only fades the row on scroll
      if (phone) {
        row.style.opacity = (1 - progress * 0.55).toFixed(3);
        if (!phoneMode) {
          phoneMode = true;
          for (const item of items) {
            item.move.style.transform = "";
            const shade = shadowPose(item.place.phone.lift * u);
            const [far, near, contact] = item.shadows;
            far.style.transform = `scale(${shade.farScale.toFixed(3)})`;
            far.style.opacity = shade.far.toFixed(3);
            near.style.transform = `scale(${shade.nearScale.toFixed(3)})`;
            near.style.opacity = shade.near.toFixed(3);
            contact.style.transform = "";
            contact.style.opacity = "0";
          }
        }
        return;
      }
      phoneMode = false;
      row.style.opacity = "";
      let moving = !still || Math.abs(pointerX - px) > 0.002 || Math.abs(pointerY - py) > 0.002;
      for (const item of items) {
        const target = hoverRef.current === item.key ? 1 : 0;
        item.hover += (target - item.hover) * 0.16;
        if (Math.abs(target - item.hover) > 0.002) moving = true;
        else item.hover = target;
        const lift = (phone ? item.place.phone.lift : item.place.lift) * u;
        const pose = packPose({ ...item.place, lift }, { t: now / 1000, land, hover: item.hover, px: phone ? 0 : px, py: phone ? 0 : py, still });
        item.move.style.transform = `translate3d(${pose.x.toFixed(2)}px, ${pose.y.toFixed(2)}px, 0) rotate(${pose.rotate.toFixed(2)}deg) scale(${pose.sx.toFixed(4)}, ${pose.sy.toFixed(4)})`;
        const shade = shadowPose(pose.height, pose.x);
        const [far, near, contact] = item.shadows;
        far.style.transform = `translate3d(${shade.x.toFixed(2)}px, 0, 0) scale(${shade.farScale.toFixed(3)})`;
        far.style.opacity = shade.far.toFixed(3);
        near.style.transform = `translate3d(${shade.x.toFixed(2)}px, 0, 0) scale(${shade.nearScale.toFixed(3)})`;
        near.style.opacity = shade.near.toFixed(3);
        contact.style.transform = `translate3d(${shade.x.toFixed(2)}px, 0, 0)`;
        contact.style.opacity = shade.contact.toFixed(3);
      }
      if (moving) wake();
    };
    const wake = () => {
      if (!frame && visible && !document.hidden) frame = window.requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (!fine.matches || reduced.matches) return;
      pointerX = (event.clientX / width - 0.5) * 2;
      pointerY = (event.clientY / height - 0.5) * 2;
      wake();
    };
    const onScroll = () => {
      scroll = window.scrollY;
      wake();
    };
    const onResize = () => {
      measure();
      wake();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      root.toggleAttribute("data-offscreen", !visible);
      if (!visible && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      wake();
    });
    const onVisibility = () => {
      if (document.hidden && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      wake();
    };
    const onHover = () => wake();

    measure();
    observer.observe(root);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    scene.addEventListener("sole:hover", onHover);
    reduced.addEventListener("change", onResize);
    wide.addEventListener("change", onResize);
    scene.dataset.ready = "";
    wake();
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      scene.removeEventListener("sole:hover", onHover);
      reduced.removeEventListener("change", onResize);
      wide.removeEventListener("change", onResize);
    };
  }, []);

  const hover = (key: string | null) => {
    hoverRef.current = key;
    setActive(key);
    sceneRef.current?.dispatchEvent(new Event("sole:hover"));
  };
  const leave = (key: string) => {
    if (hoverRef.current === key) hover(null);
  };

  const [before, after] = headline.split(accent);
  const order: HeroPack["key"][] = ["coffee", "brunch", "deli", "bar"];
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

      <div ref={sceneRef} className="hero-scene" data-testid="hero-scene">
        {/* the counter top: the marble the items land on */}
        <div className="counter-top" aria-hidden="true" />

        <div className="hero-row" data-testid="hero-stage">
          {bits.map((bit, i) => (
            <span
              key={i}
              className="bit"
              data-phone={bit.phone || undefined}
              style={{ left: `${bit.left}%`, top: `${bit.top}%`, width: `calc(${bit.size} * var(--u))`, ["--depth" as string]: bit.depth, ["--turn" as string]: `${bit.turn}deg`, ["--i" as string]: i } as CSSProperties}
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
            const aspect = pack.image.width / pack.image.height;
            return (
              <div
                key={pack.key}
                className="pack-slot"
                data-slot={pack.key}
                style={
                  {
                    ["--x" as string]: `${place.x}%`,
                    ["--h" as string]: place.h,
                    ["--ar" as string]: aspect.toFixed(4),
                    ["--lift" as string]: place.lift,
                    ["--fp" as string]: place.fp,
                    ["--turn" as string]: `${place.turn}deg`,
                    ["--i" as string]: i,
                    ["--px" as string]: `${place.phone.x}%`,
                    ["--pb" as string]: place.phone.bottom,
                    ["--plift" as string]: place.phone.lift,
                    ["--period" as string]: `${place.period}s`,
                    ["--delay" as string]: `${(-(place.phase / (2 * Math.PI)) * place.period).toFixed(2)}s`,
                  } as CSSProperties
                }
              >
                {/* its shadow on the counter top: soft and small while it floats, a tight contact shadow once it lands */}
                <span className="pack-shadows" aria-hidden="true">
                  <i className="sh sh-far" />
                  <i className="sh sh-near" />
                  <i className="sh sh-contact" />
                </span>
                <Link
                  href={pack.href}
                  className="pack"
                  data-pack={pack.key}
                  data-testid={`pack-${pack.key}`}
                  aria-label={`${pack.label[0]}${pack.label.slice(1).toLowerCase()}: ${pack.line} See it on the menu`}
                  onPointerEnter={() => hover(pack.key)}
                  onPointerLeave={() => leave(pack.key)}
                  onFocus={() => hover(pack.key)}
                  onBlur={() => leave(pack.key)}
                >
                  <span className="pack-launch">
                    <picture>
                      <source type="image/avif" srcSet={srcSet(pack.image, "avif")} sizes={HERO_SIZES[pack.key]} />
                      <source type="image/webp" srcSet={srcSet(pack.image, "webp")} sizes={HERO_SIZES[pack.key]} />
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
                </Link>
              </div>
            );
          })}
        </div>

        {/* the face of the counter: white flutes, the marble lip, a line of gold small caps */}
        <div className="counter-face" aria-hidden="true">
          <span className="counter-caption">{kicker}</span>
        </div>

        <div className="hero-copy container">
          {notice && (
            <p className="hero-notice" data-testid="hero-notice">
              {notice}
            </p>
          )}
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
      </div>
    </section>
  );
}
