import type { CSSProperties } from "react";
import type { ImageAsset } from "@/lib/content";
import { KIND, Setting } from "@/components/TableScene";

const bg = (name: string, t: ImageAsset) => ({ [name]: `url(${t.file}-${t.widths.at(-1)}.webp)` }) as CSSProperties;

/** small, stable variations so no two settings look pasted: a turn within ±3° (they are seen at an angle), a nudge along and across the table */
const TURN = [-3, 2, -1, 3, -2, 1, 2, -3, 1, -2, 3, -1];
const SHIFT = [0.6, -0.8, 0.3, -0.4, 0.9, -0.2, -0.7, 0.5, -0.3, 0.8, -0.6, 0.2];
const LIFT = [0.4, -0.5, 0.2, -0.3, 0.6, -0.1, -0.4, 0.3, 0.5, -0.6, 0.1, -0.2];
/** at most this many settings are drawn; the rest is a "+N more" note at the end of the table */
export const SHOWN = 12;

/**
 * A long marble table for a function. Each guest gets a setting, cycling
 * through the real cut-outs (cappuccino, eggs on toast, an iced latte, an açaí
 * bowl, focaccia) with a small turn and a little jitter in the spacing. At
 * most 12 are drawn; past that, a small "+N more" note sits at the end.
 */
export function FunctionScene({ guests, settings, marble }: { guests: number; settings: ImageAsset[]; marble: ImageAsset }) {
  const shown = Math.min(guests, SHOWN);
  const perSide = Math.ceil(shown / 2);
  const more = guests - shown;
  return (
    <div className="fxs fxs--long" role="img" aria-label={`A long table set for ${guests} guests`} data-testid="function-scene" data-guests={guests} style={bg("--marble", marble)}>
      <div className="fxs-table fxs-table--long">
        {(["far", "near"] as const).map((side, s) => (
          <div key={side} className="fxs-side" data-side={side}>
            {Array.from({ length: SHOWN / 2 }, (_, i) => {
              const index = s * (SHOWN / 2) + i;
              const on = i < perSide && s * perSide + i < shown;
              const image = settings[(index * 3 + s * 2) % settings.length];
              const kind = KIND[image.id] ?? { width: 150, foot: 0.6 };
              return (
                <span
                  key={i}
                  className="fxs-setting"
                  data-setting
                  data-on={on}
                  style={{
                    ["--turn" as string]: `${TURN[index]}deg`,
                    ["--shift" as string]: SHIFT[index],
                    ["--lift" as string]: LIFT[index],
                    ["--w" as string]: `${((kind.width * (side === "far" ? 0.6 : 0.66)) / 10).toFixed(2)}cqw`,
                  }}
                >
                  <span className="fxs-shadow" />
                  <Setting image={image} sizes="(min-width: 1024px) 110px, 18vw" />
                </span>
              );
            })}
          </div>
        ))}
        {more > 0 && (
          <p className="fxs-more" data-testid="function-more">
            +{more} more
          </p>
        )}
      </div>
    </div>
  );
}

/** where the food sits on the board, filled from the middle out: percent of the board, turn in degrees (±8), size, and which piece */
const SLOTS: Array<[number, number, number, number, "a" | "b" | "garnish"]> = [
  [36, 52, -5, 1, "a"],
  [66, 46, 4, 0.96, "b"],
  [50, 76, 7, 0.82, "b"],
  [20, 30, -8, 0.42, "garnish"],
  [84, 74, 6, 0.4, "garnish"],
  [22, 78, 3, 0.74, "a"],
  [82, 24, -6, 0.7, "a"],
  [50, 22, 8, 0.36, "garnish"],
  [8, 54, -4, 0.34, "garnish"],
];

/**
 * A wooden serving board on the marble counter, focaccia first: the two halves
 * of the mortadella focaccia, more of them as platters are added, with
 * rosemary and açaí berries between. Food only.
 */
export function PlatterScene({ platters, food, garnish, board, marble }: { platters: number; food: ImageAsset[]; garnish: ImageAsset[]; board: ImageAsset; marble: ImageAsset }) {
  const count = Math.min(SLOTS.length, Math.max(3, 2 + platters * 2));
  let garnishAt = 0;
  return (
    <div className="fxs" role="img" aria-label={`A board of focaccia for ${platters} ${platters === 1 ? "platter" : "platters"}`} data-testid="platter-scene" data-dishes={count} style={bg("--marble", marble)}>
      <div className="fxs-table fxs-table--counter">
        <div className="fxs-board" style={bg("--board", board)}>
          {SLOTS.map(([x, y, turn, scale, piece], i) => {
            const image = piece === "garnish" ? garnish[garnishAt++ % garnish.length] : food[piece === "a" ? 0 : 1];
            return (
              <span
                key={i}
                className="fxs-dish"
                data-dish
                data-on={i < count}
                data-piece={piece}
                style={{ left: `${x}%`, top: `${y}%`, zIndex: Math.round(y), ["--turn" as string]: `${turn}deg`, ["--size" as string]: scale }}
              >
                <Setting image={image} sizes="(min-width: 1024px) 190px, 30vw" />
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
