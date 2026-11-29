// npm run book-scenes: the Book page's painted ŚOLE rooms and the ŚOLE guest cast (G01–G24, round 12),
// placed from the slot maps in _reference/book-sole (slots-*.json). Writes public/book/scenes,
// public/book/guests-sole, public/book/occluders and content/book-sole.json.
//  - the rooms: AVIF + WebP at 800 / 1200 / 1600;
//  - the cast: every pose, AVIF + WebP at 2 sizes, never tinted;
//  - the occluders: each polygon from the slot map (tabletop, chair backs, tablecloth…) cut from the room
//    painting and drawn at its own z, so the chairs and table edges overlap the guests as they should.
import sharp from "sharp";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const REF = path.join(root, "_reference", "book-sole");
const OUT = path.join(root, "public", "book");
await rm(path.join(OUT, "guests"), { recursive: true, force: true });
await rm(path.join(OUT, "masks"), { recursive: true, force: true });
for (const d of ["scenes", "guests-sole", "occluders"]) await mkdir(path.join(OUT, d), { recursive: true });

const emit = async (img, file, widths, q = { avif: 55, webp: 80 }) => {
  for (const w of widths) {
    const r = img.clone().resize({ width: w, kernel: "lanczos3" });
    await r.clone().avif({ quality: q.avif, effort: 6 }).toFile(`${file}-${w}.avif`);
    await r.clone().webp({ quality: q.webp, alphaQuality: 90, effort: 6 }).toFile(`${file}-${w}.webp`);
  }
};

const data = { canvas: { width: 1600, height: 1066 }, scenes: {}, figures: {}, slots: {}, occluders: {} };

for (const kind of ["table", "function", "catering"]) {
  const slots = JSON.parse(await readFile(path.join(REF, `slots-${kind}.json`), "utf8"));
  const base = path.join(REF, `sole-${kind}-base.png`);
  await emit(sharp(base), path.join(OUT, "scenes", `sole-${kind}`), [800, 1200, 1600]);
  data.scenes[kind] = { file: `/book/scenes/sole-${kind}`, widths: [800, 1200, 1600] };
  // seats first, then the standing spots (or the queue)
  data.slots[kind] = [
    ...slots.chairs.map((c) => ({ id: c.id, kind: "seat", orientation: c.orientation, x: c.x, y: c.seatY, foot: c.seatFootY ?? null, scale: c.scale, z: c.z, flip: !!c.flip })),
    ...(slots.standing ?? []).map((s) => ({ id: s.id, kind: "stand", x: s.x, y: s.feetY, foot: null, scale: s.scale, z: s.z, flip: false })),
    ...(slots.queue ?? []).map((s) => ({ id: s.id, kind: "queue", x: s.x, y: s.feetY, foot: null, scale: s.scale, z: s.z, flip: false })),
  ];
  // the occluders, cut along their polygons
  data.occluders[kind] = [];
  const { data: px, info } = await sharp(base).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (const o of slots.occluders ?? []) {
    const { x, y, width, height } = o.rect;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${o.paths
      .map((p) => `<path d="M${p.map(([a, b]) => `${a - x} ${b - y}`).join("L")}Z" fill="#fff"/>`)
      .join("")}</svg>`;
    const mask = await sharp(Buffer.from(svg)).extractChannel(3).raw().toBuffer();
    const rgba = Buffer.alloc(width * height * 4);
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width; i++) {
        const s = ((y + j) * info.width + (x + i)) * 3;
        const d = (j * width + i) * 4;
        rgba[d] = px[s];
        rgba[d + 1] = px[s + 1];
        rgba[d + 2] = px[s + 2];
        rgba[d + 3] = mask[j * width + i];
      }
    const file = path.join(OUT, "occluders", `sole-${kind}-${o.id}`);
    const w = Math.min(width, 800);
    await emit(sharp(rgba, { raw: { width, height, channels: 4 } }).png(), file, [w], { avif: 70, webp: 88 });
    data.occluders[kind].push({ file: `/book/occluders/sole-${kind}-${o.id}`, width: w, left: x, top: y, w: width, h: height, z: o.z });
  }
  for (const [id, a] of Object.entries(slots.spriteAnchors)) data.figures[id] ??= { anchorX: a.x, anchorY: a.y, w: a.width, h: a.height };
}

// the cast, never recoloured
for (const f of await readdir(path.join(REF, "guests"))) {
  const id = f.replace(/\.png$/, "");
  const m = await sharp(path.join(REF, "guests", f)).metadata();
  await emit(sharp(path.join(REF, "guests", f)), path.join(OUT, "guests-sole", id), [Math.round(m.width / 3), Math.round((m.width * 2) / 3)], { avif: 60, webp: 84 });
  data.figures[id] = { ...data.figures[id], file: `/book/guests-sole/${id}`, widths: [Math.round(m.width / 3), Math.round((m.width * 2) / 3)], w: m.width, h: m.height };
}
await writeFile(path.join(root, "content", "book-sole.json"), JSON.stringify(data) + "\n");
console.log("slots", Object.values(data.slots).map((s) => s.length), "occluders", Object.values(data.occluders).flat().length, "figures", Object.keys(data.figures).length);
