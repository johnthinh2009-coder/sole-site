/**
 * The maths of the hero's floating line-up, kept pure so it can be tested.
 *
 * An item floats `lift` px above the counter top and bobs ±6px on its own
 * clock. Hovering lifts it a further 14px and turns it +4°. Scrolling the hero
 * away (`land` 0 → 1) brings it down onto the counter, straightens it, stops
 * the bob, and gives it a tiny settle as it touches down. Its shadow on the
 * counter follows its height: the higher it is, the smaller, lighter and
 * softer the shadow; on the counter it tightens into a contact shadow.
 */

export type PackMotion = {
  /** px above the counter when floating */
  lift: number;
  /** degrees */
  turn: number;
  /** 0 back … 1 front, for the pointer parallax */
  depth: number;
  /** seconds per bob */
  period: number;
  /** radians, so no two items bob together */
  phase: number;
};

export type FloatState = {
  /** seconds */
  t: number;
  /** 0 floating … 1 landed on the counter */
  land: number;
  /** 0 … 1, eased by the caller */
  hover: number;
  /** pointer position, −1 … 1 */
  px: number;
  py: number;
  /** reduced motion: no bob */
  still: boolean;
};

export const BOB = 6;
export const HOVER_RISE = 14;
export const HOVER_TURN = 4;
export const PARALLAX = 10;

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
/** ease in and out, so the items leave the air gently and arrive gently */
export const easeLand = (x: number) => {
  const t = clamp(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export function packPose(item: PackMotion, state: FloatState) {
  const landed = easeLand(state.land);
  const free = 1 - landed;
  const bob = state.still ? 0 : BOB * free * Math.sin((2 * Math.PI * state.t) / item.period + item.phase);
  const height = Math.max(0, item.lift * free + HOVER_RISE * state.hover + bob);
  // the settle: the last stretch of the landing gives a small squash, gone again once it has landed
  const touch = landed > 0.86 ? Math.sin((Math.PI * (landed - 0.86)) / 0.14) : 0;
  return {
    height,
    x: -state.px * item.depth * PARALLAX * free,
    y: -height - state.py * item.depth * (PARALLAX * 0.6) * free,
    // standing on the counter it is nearly straight
    rotate: item.turn * (free + 0.12 * landed) + HOVER_TURN * state.hover,
    sx: 1 + 0.012 * touch,
    sy: 1 - 0.022 * touch,
  };
}

/** The shadow on the counter top for an item `height` px above it (light from the upper left, so it falls a little to the right). */
export function shadowPose(height: number, x = 0) {
  const h = Math.max(0, height);
  const k = Math.min(h, 240) / 240;
  return {
    x: x * 0.6 + h * 0.1,
    /** the tight dark shadow right under the item: only once it is down */
    contact: clamp(1 - h / 10),
    /** a soft shadow: strongest close to the counter */
    near: 0.62 * clamp(1 - h / 140),
    nearScale: 1 - 0.4 * k,
    /** a wide, very soft shadow: shows once the item is up, lighter and smaller the higher it goes */
    far: (0.08 + 0.34 * clamp(h / 50)) * (1 - 0.55 * k),
    farScale: 1.2 - 0.42 * k,
  };
}

/** the <img sizes> of each hero item, shared by the hero and the home page's preloads */
export const HERO_SIZES = {
  coffee: "(max-width: 767px) 26vw, (max-width: 1023px) 18vw, 240px",
  brunch: "(max-width: 767px) 36vw, (max-width: 1023px) 22vw, 300px",
  deli: "(max-width: 767px) 30vw, (max-width: 1023px) 20vw, 290px",
  bar: "(max-width: 767px) 34vw, (max-width: 1023px) 22vw, 340px",
} as const;
