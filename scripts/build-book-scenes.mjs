// npm run book-scenes: the Book page's painted rooms (_reference/book-sole) and Le Bon's painted cast
// (../le-bon-kumo/_reference/guests-r19, P01-P16) as AVIF + WebP, plus the foreground masks cut from
// each room (the near chairs' backs, the function's tablecloth) so seated guests sit behind them.
// Writes public/book/{scenes,guests,masks} and content/book-sole.json (the places, on a 1600 x 1066 canvas).
import sharp from "sharp";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const REF = path.join(root, "_reference", "book-sole");
const CAST = existsSync(path.join(root, "_reference", "guests-r19")) ? path.join(root, "_reference", "guests-r19") : path.join(root, "..", "le-bon-kumo", "_reference", "guests-r19");
const OUT = path.join(root, "public", "book");
const W = 1600;
const H = 1066;
for (const d of ["scenes", "guests", "masks"]) await mkdir(path.join(OUT, d), { recursive: true });

const emit = async (img, file, widths, q = { avif: 55, webp: 80 }) => {
  for (const w of widths) {
    const r = img.clone().resize({ width: w, kernel: "lanczos3" });
    await r.clone().avif({ quality: q.avif, effort: 6 }).toFile(`${file}-${w}.avif`);
    await r.clone().webp({ quality: q.webp, alphaQuality: 90, effort: 6 }).toFile(`${file}-${w}.webp`);
  }
};

/* ── the places ──
   seat: a guest seen from behind on a near-row chair; x is the middle, y where they sit, h head to seat.
   stand / queue: x the middle, y the feet, h head to feet. z: further back is lower. */
const seat = (x, y, h, z, mirror = false) => ({ pose: "seat", x, y, h, z, mirror });
const stand = (x, y, h, z, mirror = false, pose = "stand") => ({ pose, x, y, h, z, mirror });
const PLACES = {
  // the long table: left row faces right, right row faces left; nearest first, alternating sides
  table: [seat(470, 770, 236, 40), seat(930, 798, 250, 40, true), seat(572, 688, 194, 30), seat(1050, 722, 212, 30, true), seat(698, 638, 170, 20), seat(1132, 677, 186, 20, true), seat(808, 602, 150, 10), seat(1196, 637, 166, 10, true)],
  // the party table: the near chairs (seen from behind), then standing round the room, then behind the table
  function: [
    seat(797, 842, 222, 40),
    seat(612, 842, 222, 40, true),
    seat(995, 842, 222, 40),
    seat(440, 842, 222, 40, true),
    seat(1180, 842, 222, 40),
    stand(230, 905, 420, 60),
    stand(1335, 905, 420, 60, true),
    stand(95, 990, 470, 62),
    stand(1485, 995, 470, 62, true),
    stand(568, 748, 300, 2),
    stand(1022, 748, 300, 2, true),
  ],
  // the queue on the customer side, facing the counter (left), each a step further back
  catering: Array.from({ length: 8 }, (_, i) => stand(650 + i * 116, 1030 + (i % 2 ? -10 : 6), 495 - i * 4, 80 - i, true, "queue")),
};
// the foreground cut from each room: a rectangle, and either every pixel (opaque) or only the dark chair wood
const MASKS = {
  table: [
    { id: "chair-l1", box: [335, 585, 615, 965], z: 41, dark: true },
    { id: "chair-r1", box: [845, 630, 1100, 1050], z: 41, dark: true },
    { id: "chair-l2", box: [490, 550, 660, 860], z: 31, dark: true },
    { id: "chair-r2", box: [990, 580, 1195, 900], z: 31, dark: true },
    { id: "chair-l3", box: [615, 525, 735, 800], z: 21, dark: true },
    { id: "chair-r3", box: [1105, 540, 1245, 830], z: 21, dark: true },
    { id: "chair-l4", box: [735, 505, 830, 780], z: 11, dark: true },
    { id: "chair-r4", box: [1180, 510, 1285, 770], z: 11, dark: true },
  ],
  function: [
    { id: "cloth", box: [265, 686, 1275, 940], z: 5, dark: false },
    ...[440, 612, 797, 995, 1180].map((c, i) => ({ id: `chair-${i + 1}`, box: [c - 78, 734, c + 78, 975], z: 41, dark: true })),
  ],
  catering: [],
};

const data = { canvas: { width: W, height: H }, scenes: {}, figures: {}, places: {}, masks: {} };

// the rooms
for (const kind of ["table", "function", "catering"]) {
  const file = path.join(OUT, "scenes", `sole-${kind}`);
  await emit(sharp(path.join(REF, `sole-${kind}-base.png`)), file, [800, 1200, 1600]);
  data.scenes[kind] = { file: `/book/scenes/sole-${kind}`, widths: [800, 1200, 1600] };
}

// the masks
for (const [kind, list] of Object.entries(MASKS)) {
  data.masks[kind] = [];
  const src = sharp(path.join(REF, `sole-${kind}-base.png`)).removeAlpha();
  for (const m of list) {
    const [x0, y0, x1, y1] = m.box;
    const { data: px, info } = await src.clone().extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).raw().toBuffer({ resolveWithObject: true });
    const rgba = Buffer.alloc(info.width * info.height * 4);
    for (let i = 0; i < info.width * info.height; i++) {
      const [r, g, b] = [px[i * 3], px[i * 3 + 1], px[i * 3 + 2]];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      // the chairs' dark wood and leather; a soft edge between 70 and 100
      const a = m.dark ? Math.max(0, Math.min(1, (82 - lum) / 22)) : 1;
      rgba.set([r, g, b, Math.round(a * 255)], i * 4);
    }
    const out = path.join(OUT, "masks", `sole-${kind}-${m.id}`);
    await emit(sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).png(), out, [Math.min(info.width, 400)], { avif: 70, webp: 88 });
    data.masks[kind].push({ file: `/book/masks/sole-${kind}-${m.id}`, width: Math.min(info.width, 400), left: x0, top: y0, w: x1 - x0, h: y1 - y0, z: m.z });
  }
}

// the cast: every pose used
const cast = Array.from({ length: 16 }, (_, i) => `P${String(i + 1).padStart(2, "0")}`);
const used = new Set();
for (const [kind, places] of Object.entries(PLACES)) {
  data.places[kind] = places.map((p, i) => {
    // a different face at every place; the catering queue starts further into the cast
    const who = cast[(i * 5 + (kind === "table" ? 0 : kind === "function" ? 3 : 7)) % 16];
    const id = `${who}-${p.pose}`;
    used.add(id);
    return { id, ...p };
  });
}
for (const id of used) {
  const img = sharp(path.join(CAST, `${id}.png`)).trim({ threshold: 4 });
  const buf = await img.png().toBuffer();
  const m = await sharp(buf).metadata();
  await emit(sharp(buf), path.join(OUT, "guests", id), [120, 240], { avif: 60, webp: 82 });
  data.figures[id] = { file: `/book/guests/${id}`, widths: [120, 240], w: m.width, h: m.height };
}
// each place's box on the canvas, from its figure's shape
for (const places of Object.values(data.places)) {
  for (const p of places) {
    const f = data.figures[p.id];
    const w = (p.h * f.w) / f.h;
    Object.assign(p, { left: Math.round(p.x - w / 2), top: Math.round(p.y - p.h), w: Math.round(w) });
  }
}
await writeFile(path.join(root, "content", "book-sole.json"), JSON.stringify(data, null, 1) + "\n");
console.log("scenes 3, masks", Object.values(data.masks).flat().length, "figures", used.size);
