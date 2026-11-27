import type { CSSProperties, ElementType, ReactNode } from "react";

/** A thin double gold frame, inset into whatever it wraps. */
export function DoubleRule({
  as: Tag = "div",
  tone = "ivory",
  inset,
  className = "",
  style,
  children,
  ...rest
}: {
  as?: ElementType;
  tone?: "ivory" | "wall";
  inset?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  [data: `data-${string}`]: string | boolean | undefined;
}) {
  return (
    <Tag className={`dr ${tone === "wall" ? "dr--wall" : ""} ${className}`.trim()} style={{ ...(inset !== undefined ? { ["--dr-in" as string]: `${inset}px` } : {}), ...style }} {...rest}>
      {children}
    </Tag>
  );
}

/** The ◆ on a hairline. */
export function Diamond({ width, className = "" }: { width?: number; className?: string }) {
  return (
    <span className={`diamond-rule ${className}`.trim()} style={width ? { ["--dw" as string]: `${width}px` } : undefined} aria-hidden="true">
      <i />
    </span>
  );
}

/** The white fluted counter: an optional marble slab on top of the vertical ribbing. */
export function Fluted({ top = true, className = "", style }: { top?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <span className={`fluted-wrap ${className}`.trim()} style={style} aria-hidden="true">
      {top && <span className="fluted-top" />}
      <span className="fluted" />
    </span>
  );
}

/**
 * The venue's pendant, as a flat illustration: a brass rod and canopy, and the
 * ribbed amber mushroom shade (gold lines, amber fill at 85%). Decoration only.
 */
export function Pendant({ rod = 60, width = 76, className = "", style }: { rod?: number; width?: number; className?: string; style?: CSSProperties }) {
  const ribs = Array.from({ length: 9 }, (_, i) => i);
  const top = rod + 6;
  const h = top + 42;
  return (
    <svg className={`pendant ${className}`.trim()} style={style} viewBox={`0 0 80 ${h}`} width={width} height={(width / 80) * h} aria-hidden="true" fill="none" stroke="currentColor">
      <defs>
        <linearGradient id="pendant-amber" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0cc98" />
          <stop offset="0.55" stopColor="#d9a466" />
          <stop offset="1" stopColor="#a8743c" />
        </linearGradient>
      </defs>
      <path d={`M40 0V${rod}`} strokeWidth="1.2" />
      <path d={`M36.5 ${rod}h7v6h-7z`} strokeWidth="1" fill="var(--gold, #b08d57)" fillOpacity="0.35" />
      {/* the mushroom shade: a squat dome with a rolled lip */}
      <path d={`M40 ${top}C22 ${top} 6 ${top + 13} 4 ${top + 30}C3.6 ${top + 33} 6 ${top + 35} 9 ${top + 35}H71C74 ${top + 35} 76.4 ${top + 33} 76 ${top + 30}C74 ${top + 13} 58 ${top} 40 ${top}Z`} fill="url(#pendant-amber)" fillOpacity="0.85" strokeWidth="1" />
      {ribs.map((i) => {
        const t = (i + 1) / 10;
        const x = 9 + 62 * t;
        const bend = (t - 0.5) * 14;
        return <path key={i} d={`M${(40 + (x - 40) * 0.18).toFixed(2)} ${top + 1.5}Q${(x - bend * 0.4).toFixed(2)} ${top + 14} ${x.toFixed(2)} ${top + 34.5}`} strokeWidth="0.6" opacity="0.8" />;
      })}
      <path d={`M9 ${top + 35}H71`} strokeWidth="1.1" />
      <ellipse cx="40" cy={top + 38.5} rx="14" ry="2.4" fill="#f6e2bf" fillOpacity="0.6" stroke="none" />
    </svg>
  );
}

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** a torn line across 0–1440, from a fixed seed (the server and the browser draw the same one) */
function tornLine(seed: number, depth: number) {
  const rand = mulberry(seed);
  const pts: Array<[number, number]> = [];
  let x = -10;
  let drift = 0;
  while (x < 1450) {
    drift = drift * 0.7 + (rand() - 0.5) * depth * 0.5;
    const y = depth * 0.5 + Math.sin(x / 210 + seed) * depth * 0.22 + drift + (rand() - 0.5) * depth * 0.28;
    pts.push([x, Math.max(1, Math.min(depth - 1, y))]);
    x += 5 + rand() * 16;
  }
  return pts;
}

/**
 * A torn-paper edge along the top or bottom of a section: the paper's colour,
 * with a frayed fibre fringe (an SVG turbulence displacement, drawn once).
 * `side="top"` sits on top of the section it belongs to (the paper is below the tear).
 */
export function TornEdge({ side = "top", color = "var(--ivory)", seed = 3, depth = 26, className = "" }: { side?: "top" | "bottom"; color?: string; seed?: number; depth?: number; className?: string }) {
  const pts = tornLine(seed, depth);
  const line = pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
  const body = side === "top" ? `M-10 ${depth + 2}L${line}L1450 ${depth + 2}Z` : `M-10 -2L${line}L1450 -2Z`;
  const fibreLine = pts.map(([x, y]) => `${x.toFixed(1)} ${(y + (side === "top" ? -1.6 : 1.6)).toFixed(1)}`).join("L");
  const fibre = side === "top" ? `M-10 ${depth + 2}L${fibreLine}L1450 ${depth + 2}Z` : `M-10 -2L${fibreLine}L1450 -2Z`;
  const id = `torn-${seed}-${side}`;
  return (
    <svg className={`torn ${className}`.trim()} style={{ ["--torn-h" as string]: `${depth}px` }} viewBox={`0 0 1440 ${depth}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id={id} x="-2%" y="-60%" width="104%" height="220%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.35" numOctaves="2" seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <path d={fibre} fill="var(--paper-core)" filter={`url(#${id})`} />
      <path d={body} fill={color} />
    </svg>
  );
}
