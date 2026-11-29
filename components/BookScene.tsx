import type { CSSProperties } from "react";
import data from "@/content/book-sole.json";

/**
 * The Book page's scenes, after Le Bon's: one painted ŚOLE room per tab (_reference/book-sole,
 * scripts/build-book-scenes.mjs) on an aspect-locked stage, filled with Le Bon's painted cast. Every place
 * is drawn from the start and the first `count` are on, so a click fades exactly one person in (+1) or the
 * last one added out (−1).
 *  - table (1–8): seated round the long table, nearest first, behind the near chairs' backs;
 *  - function: the five near chairs (seen from behind, in front of the tablecloth), then standing round the
 *    room, then behind the table from the waist up; past the room's places, "+N more";
 *  - catering: a queue on the customer side, facing the counter, 8 at most, then "+N more".
 * Reduced motion: still, no fades.
 */

export type SceneKind = "table" | "function" | "catering";
type Place = { id: string; pose: string; left: number; top: number; w: number; h: number; z: number; mirror: boolean };
type Figure = { file: string; widths: number[]; w: number; h: number };
type Mask = { file: string; width: number; left: number; top: number; w: number; h: number; z: number };
type Scene = { file: string; widths: number[] };

const W = data.canvas.width;
const H = data.canvas.height;
const SCENES = data.scenes as Record<SceneKind, Scene>;
const PLACES = data.places as Record<SceneKind, Place[]>;
const FIGURES = data.figures as Record<string, Figure>;
const MASKS = data.masks as Record<SceneKind, Mask[]>;

/** how many people each room shows before the rest are counted */
export const sceneCap = (kind: SceneKind) => PLACES[kind].length;

const box = (left: number, top: number, w: number, h: number, z: number): CSSProperties => ({
  left: `${(left / W) * 100}%`,
  top: `${(top / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
  zIndex: z,
});

function Img({ file, widths, sizes, w, h, eager }: { file: string; widths: number[]; sizes: string; w: number; h: number; eager?: boolean }) {
  const set = (ext: string) => widths.map((x) => `${file}-${x}.${ext} ${x}w`).join(", ");
  const last = widths.at(-1)!;
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img src={`${file}-${last}.webp`} width={w} height={h} alt="" loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
    </picture>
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
  /** kept for Le Bon's API: the occasion (ŚOLE's party room has its cake painted in) */
  occasion?: string;
  /** a click past a limit: each new value shakes the scene once */
  bump?: number;
  method?: "pick-up" | "delivery";
  caption?: string;
  label: string;
  testId?: string;
}) {
  const places = PLACES[kind];
  const shown = Math.max(kind === "table" ? 1 : 0, Math.min(places.length, count));
  const more = kind === "table" ? 0 : Math.max(0, count - places.length);
  return (
    <figure className="pscene" role="img" aria-label={label} data-testid={testId} data-kind={kind} data-shown={shown} data-done={done || undefined} data-bump={bump ? (bump % 2 ? "a" : "b") : undefined}>
      <div className="pscene-stage">
        <div className="pscene-layer pscene-base" style={box(0, 0, W, H, 0)}>
          <Img file={SCENES[kind].file} widths={SCENES[kind].widths} sizes="(max-width: 899px) 100vw, 50vw" w={W} h={H} eager />
        </div>
        {places.map((p, i) => {
          const f = FIGURES[p.id];
          return (
            <div key={i} className="pscene-person" data-on={i < shown || undefined} data-person={i < shown || undefined} data-slot={i} data-pose={p.pose} style={box(p.left, p.top, p.w, p.h, p.z)}>
              <div style={p.mirror ? { transform: "scaleX(-1)", height: "100%" } : { height: "100%" }}>
                <Img file={f.file} widths={f.widths} sizes="(max-width: 899px) 30vw, 120px" w={f.w} h={f.h} />
              </div>
            </div>
          );
        })}
        {MASKS[kind].map((m) => (
          <div key={m.file} className="pscene-layer pscene-mask" style={box(m.left, m.top, m.w, m.h, m.z)}>
            <Img file={m.file} widths={[m.width]} sizes="(max-width: 899px) 30vw, 240px" w={m.w} h={m.h} />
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
