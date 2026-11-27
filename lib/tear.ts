/**
 * The torn-paper line of the home intro: one irregular tear from the top of
 * the screen to the bottom, built once from a fixed seed (so the server and
 * the browser draw the same line). Nothing repeats: the big wander, the small
 * jags and the step between points are all uneven.
 *
 * Coordinates are fractions of the screen (0–1), x across and y down.
 */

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

type Point = [number, number];

function buildTear(): { line: Point[]; fibreLeft: Point[]; fibreRight: Point[] } {
  const rand = mulberry(20261127);
  const line: Point[] = [];
  let y = -0.01;
  let drift = 0;
  while (y < 1.01) {
    // a slow wander (two uneven waves) plus a short, sharp jag at every point
    const wander = Math.sin(y * 5.1 + 0.6) * 0.022 + Math.sin(y * 12.7 + 2.1) * 0.011;
    drift = drift * 0.6 + (rand() - 0.5) * 0.02;
    const jag = (rand() - 0.5) * 0.013;
    line.push([0.5 + wander + drift + jag, y]);
    y += 0.008 + rand() * 0.026;
  }
  line.push([0.5 + (rand() - 0.5) * 0.02, 1.02]);
  // the paper fibre: a thin, uneven ivory edge on each side of the tear
  const fibre = (sign: 1 | -1) => line.map(([x, py]): Point => [x - sign * (0.0025 + rand() * 0.006), py + (rand() - 0.5) * 0.004]);
  return { line, fibreLeft: fibre(1), fibreRight: fibre(-1) };
}

const tear = buildTear();
const fmt = (n: number) => Number(n.toFixed(4));
const path = (points: Point[]) => points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${fmt(x)} ${fmt(y)}`).join("");

/** clip-path shapes (objectBoundingBox units) for the two halves of the screen */
export const tearClipLeft = `M-0.02 -0.02${path(tear.line).replace(/^M/, "L")}L-0.02 1.02Z`;
export const tearClipRight = `M1.02 -0.02${path(tear.line).replace(/^M/, "L")}L1.02 1.02Z`;

/** the ivory fibre band along each half's torn edge (same units) */
export const tearFibreLeft = `${path(tear.fibreLeft)}${path([...tear.line].reverse()).replace(/^M/, "L")}Z`;
export const tearFibreRight = `${path(tear.fibreRight)}${path([...tear.line].reverse()).replace(/^M/, "L")}Z`;

export const tearPointCount = tear.line.length;
