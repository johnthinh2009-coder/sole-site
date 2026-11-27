import { describe, expect, it } from "vitest";
import { BOB, HOVER_RISE, HOVER_TURN, PARALLAX, easeLand, packPose, shadowPose } from "@/lib/float";

const cup = { lift: 81, turn: -9, depth: 0.55, period: 4.6, phase: 0 };
const at = (state: Partial<Parameters<typeof packPose>[1]>) => packPose(cup, { t: 0, land: 0, hover: 0, px: 0, py: 0, still: false, ...state });

describe("the floating line-up", () => {
  it("floats at its own height and bobs ±6px on its own clock", () => {
    const heights = Array.from({ length: 200 }, (_, i) => at({ t: (i / 200) * cup.period }).height);
    expect(Math.max(...heights) - cup.lift).toBeCloseTo(BOB, 1);
    expect(cup.lift - Math.min(...heights)).toBeCloseTo(BOB, 1);
    expect(at({}).rotate).toBe(-9);
    // reduced motion: no bob
    expect(at({ t: 1.2, still: true }).height).toBe(cup.lift);
  });

  it("hover lifts it a further 14px and turns it +4 degrees", () => {
    const pose = at({ hover: 1, still: true });
    expect(pose.height).toBe(cup.lift + HOVER_RISE);
    expect(pose.rotate).toBe(-9 + HOVER_TURN);
  });

  it("the pointer moves it by depth, 10px at most", () => {
    const pose = at({ px: 1, py: 1, still: true });
    expect(Math.abs(pose.x)).toBeLessThanOrEqual(PARALLAX);
    expect(Math.abs(pose.x)).toBeCloseTo(PARALLAX * cup.depth, 5);
  });

  it("scrolling lands it on the counter: no height, nearly straight, no bob, no parallax", () => {
    const landed = at({ land: 1, t: 1.3, px: 1 });
    expect(landed.height).toBe(0);
    expect(Math.abs(landed.rotate)).toBeLessThan(1.5);
    expect(landed.x).toBeCloseTo(0, 5);
    expect(landed.sx).toBeCloseTo(1, 5);
    expect(landed.sy).toBeCloseTo(1, 5);
    // on the way down it settles a little, then is still
    expect(at({ land: easeInverse(0.93), still: true }).sy).toBeLessThan(1);
    // it comes down steadily
    const path = [0, 0.25, 0.5, 0.75, 1].map((land) => at({ land, still: true }).height);
    for (let i = 1; i < path.length; i++) expect(path[i]).toBeLessThan(path[i - 1]);
  });

  it("its shadow follows its height: higher is smaller, lighter and softer; down, a contact shadow", () => {
    const low = shadowPose(4);
    const mid = shadowPose(60);
    const high = shadowPose(200);
    expect(high.nearScale).toBeLessThan(mid.nearScale);
    expect(high.farScale).toBeLessThan(mid.farScale);
    expect(high.near + high.far).toBeLessThan(mid.near + mid.far);
    // the sharp parts fade as it rises; what is left is the soft one
    expect(mid.near).toBeLessThan(low.near);
    expect(high.far).toBeGreaterThan(high.near);
    const down = shadowPose(0);
    expect(down.contact).toBe(1);
    expect(mid.contact).toBe(0);
    // light from the upper left: the shadow falls a little to the right as it rises
    expect(high.x).toBeGreaterThan(low.x);
  });
});

/** the land value at which the eased progress reaches `target` */
function easeInverse(target: number) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (easeLand(mid) < target) lo = mid;
    else hi = mid;
  }
  return lo;
}
