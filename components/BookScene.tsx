import type { CSSProperties } from "react";
import data from "@/content/book-sole.json";

/**
 * The Book page's scenes: one painted ŚOLE room per tab, filled with ŚOLE's own cast (G01–G24) from the
 * slot maps (_reference/book-sole/slots-*.json, scripts/build-book-scenes.mjs). Every place is drawn from
 * the start and the first `count` are on, so a click fades exactly one person in (+1) or the last one
 * added out (−1).
 *  - Seated: the pose that matches the chair (side-on facing left or right, or from behind); the body
 *    above the seat at the chair's scale, the legs reaching down to its floor line; the table and chair
 *    backs (cut from the painting) drawn over them.
 *  - Standing: feet on the floor at the spot's scale. Catering: the six-place queue, front to back.
 * Tables and functions fill the seats first, then the standing spots. Every place is a different guest.
 * The guests are never tinted. Reduced motion: no fades.
 */

export type SceneKind = "table" | "function" | "catering";
type Slot = { id: string; kind: "seat" | "stand" | "queue"; orientation?: string; x: number; y: number; foot: number | null; scale: number; z: number; flip: boolean };
type Figure = { file: string; widths: number[]; w: number; h: number; anchorX: number; anchorY: number };
type Occluder = { file: string; width: number; left: number; top: number; w: number; h: number; z: number };

const W = data.canvas.width;
const H = data.canvas.height;
const SCENES = data.scenes as Record<SceneKind, { file: string; widths: number[] }>;
const SLOTS = data.slots as Record<SceneKind, Slot[]>;
const FIGURES = data.figures as Record<string, Figure>;
const OCCLUDERS = data.occluders as Record<SceneKind, Occluder[]>;
const OFFSET: Record<SceneKind, number> = { table: 0, function: 5, catering: 11 };

/** how many people each room shows before the rest are counted */
export const sceneCap = (kind: SceneKind) => SLOTS[kind].length;

/** who sits at place i: a different one of the 24 at every place in a room */
export const guestFor = (kind: SceneKind, i: number) => `G${String(((i * 7 + OFFSET[kind]) % 24) + 1).padStart(2, "0")}`;

const pct = (left: number, top: number, w: number, h: number, z: number): CSSProperties => ({
  left: `${(left / W) * 100}%`,
  top: `${(top / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
  zIndex: z,
});

function Img({ file, widths, sizes, w, h, eager }: { file: string; widths: number[]; sizes: string; w: number; h: number; eager?: boolean }) {
  const set = (ext: string) => widths.map((x) => `${file}-${x}.${ext} ${x}w`).join(", ");
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img src={`${file}-${widths.at(-1)}.webp`} width={w} height={h} alt="" loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
    </picture>
  );
}

/** one guest at a place: uniform above the anchor; for a seat with a floor line, the legs stretched to it */
function Person({ slot, sprite, on, index }: { slot: Slot; sprite: string; on: boolean; index: number }) {
  const f = FIGURES[sprite];
  const k = slot.scale / f.h;
  const w = f.w * k;
  const left = slot.x - (slot.flip ? f.w - f.anchorX : f.anchorX) * k;
  const top = slot.y - f.anchorY * k;
  const legs = slot.foot !== null && f.anchorY < f.h ? (slot.foot - slot.y) / (f.h - f.anchorY) : k;
  const total = f.anchorY * k + (f.h - f.anchorY) * legs;
  const sizes = "(max-width: 899px) 25vw, 140px";
  const flip = slot.flip ? { transform: "scaleX(-1)" } : undefined;
  return (
    <div className="pscene-person" data-on={on || undefined} data-person={on || undefined} data-slot={index} data-pose={slot.kind} data-guest={sprite} style={pct(left, top, w, total, slot.z)}>
      <div className="pscene-part" style={{ height: `${((f.anchorY * k) / total) * 100}%`, ...flip }}>
        <div style={{ height: `${(f.h / f.anchorY) * 100}%` }}>
          <Img file={f.file} widths={f.widths} sizes={sizes} w={f.w} h={f.h} />
        </div>
      </div>
      {f.anchorY < f.h && (
        <div className="pscene-part" style={{ height: `${(((f.h - f.anchorY) * legs) / total) * 100}%`, ...flip }}>
          <div style={{ height: `${(f.h / (f.h - f.anchorY)) * 100}%`, transform: `translateY(${(-f.anchorY / f.h) * 100}%)` }}>
            <Img file={f.file} widths={f.widths} sizes={sizes} w={f.w} h={f.h} />
          </div>
        </div>
      )}
    </div>
  );
}

export function BookScene({
  kind,
  count,
  done = false,
  bump = 0,
  caption,
  label,
  testId,
}: {
  kind: SceneKind;
  /** guests (table / function) or people (catering) */
  count: number;
  done?: boolean;
  occasion?: string;
  /** a click past a limit: each new value shakes the scene once */
  bump?: number;
  method?: "pick-up" | "delivery";
  caption?: string;
  label: string;
  testId?: string;
}) {
  const slots = SLOTS[kind];
  const shown = Math.max(kind === "table" ? 1 : 0, Math.min(slots.length, count));
  const more = kind === "table" ? 0 : Math.max(0, count - slots.length);
  return (
    <figure className="pscene" role="img" aria-label={label} data-testid={testId} data-kind={kind} data-shown={shown} data-done={done || undefined} data-bump={bump ? (bump % 2 ? "a" : "b") : undefined}>
      <div className="pscene-stage">
        <div className="pscene-layer pscene-base" style={pct(0, 0, W, H, 0)}>
          <Img file={SCENES[kind].file} widths={SCENES[kind].widths} sizes="(max-width: 899px) 100vw, 50vw" w={W} h={H} eager />
        </div>
        {slots.map((slot, i) => {
          const g = guestFor(kind, i);
          const sprite = slot.kind === "seat" ? `${g}-seat-${slot.orientation}` : `${g}-${slot.kind}`;
          return <Person key={i} slot={slot} sprite={sprite} on={i < shown} index={i} />;
        })}
        {OCCLUDERS[kind].map((o) => (
          <div key={o.file} className="pscene-layer pscene-mask" style={pct(o.left, o.top, o.w, o.h, o.z)}>
            <Img file={o.file} widths={[o.width]} sizes="(max-width: 899px) 50vw, 400px" w={o.w} h={o.h} />
          </div>
        ))}
        <div className="pscene-light" />
      </div>
      {more > 0 && (
        <p className="pscene-more" data-testid="scene-more">
          +{more} more
        </p>
      )}
      {caption && (
        <figcaption className="pscene-caption" aria-hidden="true" data-testid="scene-caption">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
