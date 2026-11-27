import type { CSSProperties } from "react";
import { MAX_GUESTS } from "@/lib/booking";
import type { ImageAsset } from "@/lib/content";

type Props = {
  guests: number;
  name: string;
  /** e.g. "Sat 28 Nov", or "" */
  day: string;
  /** e.g. "10:00am", or "" */
  time: string;
  notes: string;
  /** after a successful request: the card turns to its back and the gold Ś seal presses on */
  confirmed: boolean;
  /** table settings cut from the demo photos, and the marble top */
  settings: ImageAsset[];
  marble: ImageAsset;
};

type Layout = "round" | "long" | "double";
type Point = { x: number; y: number };

/**
 * The scene is laid out in a 1000 x 640 "world": the marble table seen from
 * above at the same angle the photos were taken from, so the cut-outs sit on
 * it without being turned or stretched.
 */
export const WORLD = { width: 1000, height: 640, cx: 500, cy: 335 };
const SCALE: Record<Layout, number> = { round: 1, long: 0.94, double: 0.74 };

const layoutFor = (guests: number): Layout => (guests <= 4 ? "round" : guests <= 6 ? "long" : "double");

/** how wide each kind of setting is drawn (tenths of a cqw), and where it touches the table (fraction of its height) */
export const KIND: Record<string, { width: number; foot: number }> = {
  "set-cappuccino": { width: 142, foot: 0.63 },
  "set-eggs": { width: 186, foot: 0.5 },
  "set-acai": { width: 136, foot: 0.9 },
  "set-latte": { width: 64, foot: 0.94 },
  "set-focaccia": { width: 196, foot: 0.52 },
};
const kindOf = (image: ImageAsset) => KIND[image.id] ?? { width: 150, foot: 0.6 };

/** Where setting `index` sits for a table of `count`. */
function seat(count: number, index: number): Point {
  const layout = layoutFor(count);
  if (layout === "round") {
    // one sits nearest us, two face each other, three and four leave the middle clear for the card
    const start = count === 1 ? 90 : count === 2 ? 180 : count === 3 ? 90 : 45;
    const angle = ((start + (index * 360) / count) * Math.PI) / 180;
    return { x: WORLD.cx + Math.cos(angle) * 226, y: WORLD.cy + Math.sin(angle) * 118 };
  }
  const top = Math.floor(count / 2);
  const onTop = index >= count - top;
  const perSide = onTop ? top : count - top;
  const slot = onTop ? index - (count - top) : index;
  const width = layout === "long" ? 700 : 900;
  const step = width / perSide;
  return { x: WORLD.cx - width / 2 + step * (slot + 0.5), y: onTop ? 232 : 452 };
}

/** A setting that isn't at the table yet waits just outside its future place. */
function position(guests: number, index: number): Point & { on: boolean } {
  if (index < guests) return { ...seat(guests, index), on: true };
  const future = seat(index + 1, index);
  const dx = future.x - WORLD.cx;
  const dy = future.y - WORLD.cy;
  const length = Math.hypot(dx, dy) || 1;
  return { x: future.x + (dx / length) * 160, y: future.y + (dy / length) * 120, on: false };
}

/** Each setting is put down a little differently: a small, stable turn and nudge per seat. */
const TURN = [-3, 2, -1.5, 3, -2.5, 1, 2.5, -2, 1.5, -3, 2, -1];
const NUDGE = [0, 6, -5, 4, -7, 3, -4, 7, -3, 5, -6, 2];
const pct = (value: number, of: number) => `${((value / of) * 100).toFixed(3)}%`;
const box = (x: number, y: number, w: number, h: number): CSSProperties => ({ left: pct(x, WORLD.width), top: pct(y, WORLD.height), width: pct(w, WORLD.width), height: pct(h, WORLD.height) });
/** moving things are placed with a transform (world units are tenths of a cqw), so they glide */
const glide = (x: number, y: number) => ({ ["--x" as string]: `${(x / 10).toFixed(2)}cqw`, ["--y" as string]: `${(y / 10).toFixed(2)}cqw` }) as CSSProperties;

export function Setting({ image, sizes, eager = false }: { image: ImageAsset; sizes: string; eager?: boolean }) {
  const src = (width: number) => `${image.file}-${width}.webp`;
  return (
    // a pre-built cut-out with its own srcSet
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src(image.widths[0])}
      srcSet={image.widths.map((w) => `${src(w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt=""
      width={image.width}
      height={image.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
    />
  );
}

/**
 * The live table: the venue's white marble under a light from the upper left,
 * one setting per guest (cappuccino, eggs on toast, an açaí bowl, an iced
 * latte: they slide in and out as the number changes; seven or more push two
 * tables together), and a reservation card in the poster style, with a double
 * gold frame, that mirrors what is typed.
 */
export function TableScene({ guests, name, day, time, notes, confirmed, settings, marble }: Props) {
  const layout = layoutFor(guests);
  const when = [day, time].filter(Boolean).join(" · ");
  const shown = name.trim();
  const note = notes.trim();
  const top = { ["--marble" as string]: `url(${marble.file}-${marble.widths.at(-1)}.webp)` } as CSSProperties;

  return (
    <div
      className="tscene"
      role="img"
      aria-label={`A table set for ${guests} ${guests === 1 ? "guest" : "guests"}`}
      data-testid="table-scene"
      data-guests={guests}
      data-layout={layout}
      data-confirmed={confirmed || undefined}
      style={top}
    >
      {/* the three table shapes cross-fade as the party grows */}
      <div className="tscene-table" data-shape="round" style={box(165, 125, 670, 420)} />
      <div className="tscene-table" data-shape="long" style={box(105, 140, 790, 400)} />
      <div className="tscene-table tscene-table--pair" data-shape="double" style={box(12, 140, 976, 400)}>
        <span />
        <span />
      </div>

      {Array.from({ length: MAX_GUESTS }, (_, i) => {
        const p = position(guests, i);
        const image = settings[(i * 2 + (i > 5 ? 1 : 0)) % settings.length];
        const kind = kindOf(image);
        const far = p.y < WORLD.cy ? 0.93 : 1;
        return (
          <span
            key={i}
            className="tscene-setting"
            data-setting
            data-on={p.on}
            data-kind={image.id}
            style={{
              ...glide(p.x + NUDGE[i], p.y),
              zIndex: Math.round(p.y),
              ["--w" as string]: `${((kind.width * SCALE[layout] * far) / 10).toFixed(2)}cqw`,
              ["--foot" as string]: `${(kind.foot * 100).toFixed(0)}%`,
              ["--turn" as string]: `${TURN[i]}deg`,
            }}
          >
            <span className="tscene-setting-shadow" />
            <Setting image={image} sizes="(min-width: 1024px) 150px, 26vw" eager={i < 4} />
          </span>
        );
      })}

      {/* the reservation card: their poster in small */}
      <div className="rcard" data-testid="tent-card" data-flipped={confirmed || undefined} aria-hidden="true" style={{ zIndex: WORLD.cy }}>
        <span className="rcard-shadow" />
        <div className="rcard-inner">
          <div className="rcard-face rcard-front frame">
            <span className="rcard-caps">Reserved</span>
            <span className="rcard-name" data-empty={!shown || undefined} data-testid="tent-name">
              {shown || "Your name"}
            </span>
            <span className="rcard-caps rcard-when" data-testid="tent-when">
              {when || "Day · time"}
            </span>
            <span className="rcard-note" data-on={Boolean(note)} data-testid="table-note">
              {note}
            </span>
          </div>
          <div className="rcard-face rcard-back frame" data-testid="tent-back">
            <span className="rcard-caps">Reserved for</span>
            <span className="rcard-name">{shown}</span>
            <span className="rcard-caps rcard-when">{when}</span>
            <span className="rcard-note" data-on="true">
              We&rsquo;ll call to confirm
            </span>
            <span className="rcard-seal seal" data-testid="tent-seal">
              <span>Ś</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
