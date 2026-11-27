/**
 * Image pipeline:  node scripts/build-images.mjs
 *
 * Reads the source material in _reference/ (read-only) plus any client photos
 * dropped into content/photos/, and writes AVIF + WebP files at the sizes the
 * site actually displays to public/img/, with the typed manifest
 * content/images.json. Originals are never modified.
 *
 * Every manifest entry carries
 *   source: "ai-demo"   an AI-generated demo image from _reference/gpt-images (see its MANIFEST.md)
 *           "venue"     a crop of the venue's own interior photo
 *           "rendered"  drawn by this script (the wooden board)
 *           "client"    a real photo supplied by the client (content/photos/)
 *   demo:   true for everything except "client"
 *
 * To give a menu item a real photo: drop  content/photos/<id>.jpg  (or .png),
 * run `npm run images`, and set  "image": "<id>"  on the item in content/menu.json.
 */
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ref = (...p) => path.join(root, "_reference", ...p);
const gpt = (name) => ref("gpt-images", `${name}.png`);
const outDir = path.join(root, "public", "img");
const DEMO_NOTE = "AI-generated demo — replace with a real photo when available";

sharp.cache(false);
const manifest = {};

/** Write one image at several widths in AVIF + WebP and record it. */
async function emit(id, pipeline, meta, widths, { alpha = false, quality } = {}) {
  const base = await pipeline.png().toBuffer();
  const { width, height } = await sharp(base).metadata();
  const sizes = [...new Set(widths.map((w) => Math.min(w, width)))].sort((a, b) => a - b);
  for (const w of sizes) {
    const resized = sharp(base).resize({ width: w, kernel: "lanczos3" });
    await resized.clone().avif({ quality: quality ?? (alpha ? 58 : 52), effort: 5 }).toFile(path.join(outDir, `${id}-${w}.avif`));
    await resized.clone().webp({ quality: (quality ?? (alpha ? 58 : 52)) + 26, alphaQuality: 90, effort: 5 }).toFile(path.join(outDir, `${id}-${w}.webp`));
  }
  const largest = sizes.at(-1);
  manifest[id] = {
    file: `/img/${id}`,
    widths: sizes,
    width: largest,
    height: Math.round((height / width) * largest),
    alt: meta.alt,
    source: meta.source,
    demo: meta.source !== "client",
    ...(meta.note ? { note: meta.note } : {}),
  };
  process.stdout.write(`  ${id}  ${sizes.join("/")}\n`);
}

/** Trim the transparent margin (keeping `pad` px) and report the box that was kept, in source pixels. */
async function trimmed(file, pad = 6) {
  const { info } = await sharp(file).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  const meta = await sharp(file).metadata();
  const left = Math.max(0, -info.trimOffsetLeft - pad);
  const top = Math.max(0, -info.trimOffsetTop - pad);
  const width = Math.min(meta.width - left, info.width + pad * 2);
  const height = Math.min(meta.height - top, info.height + pad * 2);
  return { pipeline: sharp(file).extract({ left, top, width, height }), box: { left, top, width, height } };
}

/**
 * Cut a shape out of an opaque photo: `shapes` is SVG markup (white = keep) in
 * the photo's own pixel space. The mask edge is feathered a little so the
 * cut-out has no hard, stuck-on outline.
 */
async function cutout(file, shapes, { feather = 1.4 } = {}) {
  const { width, height } = await sharp(file).metadata();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#000"/><g fill="#fff" stroke="none">${shapes}</g></svg>`;
  const mask = await sharp(Buffer.from(svg)).blur(feather).extractChannel(0).raw().toBuffer();
  const rgb = await sharp(file).removeAlpha().raw().toBuffer();
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0, p = 0; i < width * height; i++, p += 4) {
    rgba[p] = rgb[i * 3];
    rgba[p + 1] = rgb[i * 3 + 1];
    rgba[p + 2] = rgb[i * 3 + 2];
    rgba[p + 3] = mask[i];
  }
  const full = await sharp(rgba, { raw: { width, height, channels: 4 } }).png().toBuffer();
  const { data, info } = await sharp(full).trim({ threshold: 1 }).png().toBuffer({ resolveWithObject: true });
  return { pipeline: sharp(data), box: { left: -info.trimOffsetLeft, top: -info.trimOffsetTop, width: info.width, height: info.height } };
}

const ellipse = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
/** A closed smooth curve through the points (Catmull-Rom → cubic Béziers). */
function blob(points) {
  const n = points.length;
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return `<path d="${d}Z"/>`;
}

/* ───────────── a wooden serving board, rendered (no wood photo exists in the reference) ───────────── */

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function valueNoise(seed) {
  const size = 256;
  const rand = mulberry(seed);
  const grid = Float32Array.from({ length: size * size }, () => rand());
  const at = (x, y) => grid[(((y % size) + size) % size) * size + (((x % size) + size) % size)];
  const smooth = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = smooth(x - xi);
    const yf = smooth(y - yi);
    const top = at(xi, yi) * (1 - xf) + at(xi + 1, yi) * xf;
    const bottom = at(xi, yi + 1) * (1 - xf) + at(xi + 1, yi + 1) * xf;
    return top * (1 - yf) + bottom * yf;
  };
}
async function woodBoard(width, height) {
  const warp = valueNoise(11);
  const fibre = valueNoise(23);
  const blotch = valueNoise(37);
  const light = [214, 170, 118];
  const mid = [181, 131, 82];
  const dark = [128, 84, 48];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const data = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // long grain running left to right: rings bent by slow noise, with fine fibres on top
      const bend = warp(x / 420, y / 70) * 2.4 + warp(x / 130, y / 26) * 0.5;
      const ring = 0.5 + 0.5 * Math.sin((y / height) * 34 + bend * 6.5);
      const fine = fibre(x / 46, y / 1.7) * 0.55 + fibre(x / 14, y / 0.9) * 0.3;
      const cloud = blotch(x / 300, y / 180);
      let t = ring * 0.5 + fine * 0.42 + cloud * 0.25 - 0.12;
      t = Math.max(0, Math.min(1, t));
      const colour = t < 0.5 ? mix(light, mid, t * 2) : mix(mid, dark, (t - 0.5) * 2);
      const p = (y * width + x) * 3;
      data[p] = colour[0];
      data[p + 1] = colour[1];
      data[p + 2] = colour[2];
    }
  }
  return sharp(data, { raw: { width, height, channels: 3 } }).blur(0.6).modulate({ saturation: 0.92 });
}

/** dark and light specks at a few low alphas only, so the PNG stays tiny */
function grainTile(size) {
  const rand = mulberry(5);
  const grain = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const dark = rand() < 0.5;
    const level = Math.floor(rand() * 3);
    grain[i * 4] = dark ? 60 : 255;
    grain[i * 4 + 1] = dark ? 40 : 255;
    grain[i * 4 + 2] = dark ? 20 : 255;
    grain[i * 4 + 3] = level * (dark ? 4 : 5);
  }
  return grain;
}

/* ───────────── main ───────────── */

async function main() {
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  const boxes = {};

  /* 1. the hero packaging: blank print areas, lettering is added in code */
  console.log("packaging");
  const packs = [
    ["pack-cup", "A burgundy takeaway coffee cup with an ivory lid", [180, 260, 390, 520]],
    ["pack-brunch-box", "A kraft brunch box with an ivory band", [240, 360, 540, 720]],
    ["pack-deli-bag", "An ivory paper bag with rosemary focaccia", [180, 260, 390, 520]],
    ["pack-spritz", "An orange spritz in a stemmed glass", [180, 260, 390, 520]],
  ];
  for (const [id, alt, widths] of packs) {
    const { pipeline, box } = await trimmed(gpt(id));
    boxes[id] = box;
    await emit(id, pipeline, { alt, source: "ai-demo", note: DEMO_NOTE }, widths, { alpha: true });
  }

  /* 2. floating bits */
  console.log("bits");
  const bits = {
    "bit-bean-1": "A roasted coffee bean",
    "bit-bean-2": "A roasted coffee bean",
    "bit-bean-3": "A roasted coffee bean",
    "bit-rosemary-1": "A sprig of rosemary",
    "bit-rosemary-2": "A sprig of rosemary",
    "bit-acai": "Açaí berries",
  };
  for (const [id, alt] of Object.entries(bits)) {
    const { pipeline } = await trimmed(gpt(id), 4);
    await emit(id, pipeline, { alt, source: "ai-demo", note: DEMO_NOTE }, [72, 144, 288], { alpha: true });
  }

  /* 3. the intro bean: cropped to the bean and faded out at the edges, so it sits on a CSS backdrop */
  console.log("intro");
  {
    const crop = { left: 480, top: 60, width: 1600, height: 1320 };
    const fade = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${crop.width}" height="${crop.height}"><defs><radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0.62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient></defs><rect width="100%" height="100%" fill="#000"/><ellipse cx="50%" cy="50%" rx="50%" ry="50%" fill="url(#g)"/></svg>`,
    );
    const mask = await sharp(fade).extractChannel(0).raw().toBuffer();
    const rgb = await sharp(gpt("intro-bean")).extract(crop).removeAlpha().raw().toBuffer();
    const rgba = Buffer.alloc(crop.width * crop.height * 4);
    for (let i = 0, p = 0; i < crop.width * crop.height; i++, p += 4) {
      rgba[p] = rgb[i * 3];
      rgba[p + 1] = rgb[i * 3 + 1];
      rgba[p + 2] = rgb[i * 3 + 2];
      rgba[p + 3] = mask[i];
    }
    await emit("intro-bean", sharp(rgba, { raw: { width: crop.width, height: crop.height, channels: 4 } }), { alt: "", source: "ai-demo", note: DEMO_NOTE }, [480, 800, 1200], { alpha: true, quality: 50 });
  }

  /* 4. demo menu photos: the whole photo (item drawer) and a portrait crop (the arch tile) */
  console.log("menu photos");
  const demos = {
    "demo-cappuccino": ["A cappuccino with latte art on the marble counter", 790],
    "demo-iced-latte": ["An iced latte in a ribbed glass on the marble counter", 790],
    "demo-eggs-toast": ["Soft scrambled eggs on sourdough with roast cherry tomatoes", 783],
    "demo-focaccia": ["A mortadella, stracciatella and pistachio focaccia, cut in half", 800],
    "demo-acai": ["An açaí bowl with banana, berries and granola", 771],
    "demo-spritz": ["An orange spritz with ice and an orange slice", 800],
  };
  for (const [id, [alt, centre]] of Object.entries(demos)) {
    await emit(id, sharp(gpt(id)), { alt, source: "ai-demo", note: DEMO_NOTE }, [480, 800, 1200]);
    const width = 1066;
    const left = Math.max(0, Math.min(1600 - width, Math.round(centre - width / 2)));
    await emit(`${id}-tile`, sharp(gpt(id)).extract({ left, top: 0, width, height: 1280 }), { alt, source: "ai-demo", note: DEMO_NOTE }, [280, 420, 560, 840]);
  }
  // real photos from the client, when there are any: content/photos/<id>.(jpg|png)
  const clientDir = path.join(root, "content", "photos");
  const clientFiles = await readdir(clientDir).catch(() => []);
  for (const file of clientFiles.filter((name) => /\.(jpe?g|png|webp)$/i.test(name))) {
    const id = file.replace(/\.[^.]+$/, "");
    const input = path.join(clientDir, file);
    await emit(id, sharp(input).rotate(), { alt: "", source: "client" }, [480, 800, 1200]);
    await emit(`${id}-tile`, sharp(input).rotate().resize({ width: 1066, height: 1280, fit: "cover" }), { alt: "", source: "client" }, [280, 420, 560, 840]);
  }

  /* 5. the venue: the lit arch (home story) and the fluted counter (about). No faces, no CCTV dome. */
  console.log("venue");
  await emit(
    "venue-arch",
    sharp(ref("interior", "arch-alcoves-acai-board.jpg")).extract({ left: 24, top: 28, width: 312, height: 468 }).modulate({ brightness: 1.04, saturation: 1.05 }),
    { alt: "The burgundy wall at ŚOLE with its lit arched alcoves", source: "venue", note: "From the venue's own Instagram story" },
    [312, 624],
  );
  await emit(
    "venue-counter",
    sharp(ref("interior", "interior-counter-story.jpg")).extract({ left: 0, top: 1108, width: 840, height: 300 }).modulate({ brightness: 1.03 }),
    { alt: "The white fluted counter at ŚOLE with its gold lettering", source: "venue", note: "From the venue's own Instagram story" },
    [480, 840],
  );

  /* 6. the booking scenes: marble from the demo photos, table settings cut from them, a board */
  console.log("scenes");
  await emit("scene-marble", sharp(gpt("demo-iced-latte")).extract({ left: 1040, top: 340, width: 560, height: 540 }), { alt: "", source: "ai-demo", note: "The marble counter top, cropped from a demo photo" }, [560]);
  await emit("scene-marble-b", sharp(gpt("demo-acai")).extract({ left: 1262, top: 300, width: 338, height: 560 }).rotate(90), { alt: "", source: "ai-demo", note: "The marble counter top, cropped from a demo photo" }, [560]);

  const settings = {
    "set-cappuccino": [
      "demo-cappuccino",
      // saucer, the cup's rim, its body down to the foot, and the handle
      ellipse(772, 797, 481, 298) + ellipse(770, 495, 340, 215) + `<rect x="431" y="495" width="678" height="150"/>` + ellipse(770, 690, 336, 222) + ellipse(1185, 645, 96, 138),
      "A cappuccino",
    ],
    "set-eggs": ["demo-eggs-toast", ellipse(783, 734, 653, 416), "Eggs on toast"],
    "set-acai": [
      "demo-acai",
      // the rim, then the bowl narrowing to its foot
      ellipse(771, 617, 479, 367) + `<path d="M292 617A479 470 0 0 0 1250 617Z"/>`,
      "An açaí bowl",
    ],
    "set-latte": [
      "demo-iced-latte",
      ellipse(790, 310, 225, 128) + `<path d="M565 310L1015 310L970 1060L610 1060Z"/>` + ellipse(790, 1060, 180, 58),
      "An iced latte",
    ],
    "set-focaccia": [
      "demo-focaccia",
      ellipse(786, 730, 738, 445) + blob([[150, 640], [230, 492], [384, 402], [470, 342], [690, 292], [796, 300], [836, 400], [990, 420], [1260, 480], [1400, 570], [1424, 640], [1200, 700], [700, 700], [300, 700]]),
      "A focaccia on a plate",
    ],
  };
  for (const [id, [source, shapes, alt]] of Object.entries(settings)) {
    const { pipeline } = await cutout(gpt(source), shapes);
    await emit(id, pipeline, { alt, source: "ai-demo", note: "Cut out of a demo photo for the booking table" }, [120, 240, 360], { alpha: true });
  }
  // the two halves of the focaccia on their own, for the catering board
  const halves = {
    "food-focaccia-a": [[150, 632], [182, 566], [222, 506], [270, 468], [336, 438], [388, 400], [436, 360], [476, 342], [566, 320], [692, 294], [790, 302], [802, 336], [826, 400], [800, 432], [836, 446], [832, 500], [800, 542], [770, 582], [746, 640], [722, 690], [700, 722], [650, 770], [560, 838], [400, 922], [348, 934], [300, 898], [258, 850], [228, 828], [180, 742], [214, 700], [166, 660]],
    "food-focaccia-b": [[722, 692], [762, 622], [802, 562], [842, 482], [882, 458], [950, 428], [1002, 422], [1100, 456], [1200, 482], [1290, 502], [1358, 542], [1406, 592], [1416, 632], [1392, 690], [1378, 726], [1386, 790], [1390, 838], [1338, 878], [1326, 918], [1292, 956], [1200, 946], [1100, 932], [1000, 912], [900, 902], [850, 888], [704, 858], [644, 828], [650, 790], [692, 746]],
  };
  for (const [id, points] of Object.entries(halves)) {
    const { pipeline } = await cutout(gpt("demo-focaccia"), blob(points), { feather: 2 });
    await emit(id, pipeline, { alt: "Half a mortadella focaccia", source: "ai-demo", note: "Cut out of a demo photo for the catering board" }, [160, 320, 480], { alpha: true });
  }
  await emit("scene-board", await woodBoard(1200, 760), { alt: "", source: "rendered", note: "Wood grain drawn by scripts/build-images.mjs: there is no wood photo in the reference. Swap for a photo of ŚOLE's own boards." }, [600, 1200]);

  /* 6b. paper grain: a faint tile laid over the ivory (about 3% at most) */
  await sharp(grainTile(120), { raw: { width: 120, height: 120, channels: 4 } }).png({ compressionLevel: 9, palette: true, colours: 8 }).toFile(path.join(outDir, "grain.png"));

  /* 7. brand: icon and social image (burgundy, gold lockup) */
  console.log("brand");
  const gold = "#B08D57";
  const burgundy = "#5B1220";
  const tint = async (file, height, colour) => {
    const shape = await sharp(file, { density: 600 }).resize({ height }).png().toBuffer();
    const { width } = await sharp(shape).metadata();
    return sharp({ create: { width, height, channels: 4, background: colour } }).composite([{ input: shape, blend: "dest-in" }]).png().toBuffer();
  };
  const lockup = await tint(ref("brand", "logo-sole-lockup.svg"), 300, gold);
  const frame = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect x="28" y="28" width="1144" height="574" fill="none" stroke="${gold}" stroke-width="2"/><rect x="38" y="38" width="1124" height="554" fill="none" stroke="${gold}" stroke-width="1"/></svg>`,
  );
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: burgundy } })
    .composite([{ input: frame }, { input: lockup, gravity: "centre" }])
    .jpeg({ quality: 88 })
    .toFile(path.join(root, "public", "og.jpg"));
  const word = await tint(ref("brand", "wordmark-sole.svg"), 250, gold);
  // the icon: the Ś of the wordmark on burgundy
  const sWidth = Math.round((await sharp(word).metadata()).width * 0.262);
  const sGlyph = await sharp(word).extract({ left: 0, top: 0, width: sWidth, height: 250 }).png().toBuffer();
  await sharp({ create: { width: 512, height: 512, channels: 4, background: burgundy } })
    .composite([
      { input: Buffer.from('<svg width="512" height="512"><rect width="512" height="512" rx="96" fill="#fff"/></svg>'), blend: "dest-in" },
      { input: await sharp(sGlyph).resize({ height: 330 }).png().toBuffer(), gravity: "centre" },
    ])
    .png()
    .toFile(path.join(root, "app", "icon.png"));

  await writeFile(path.join(root, "content", "images.json"), JSON.stringify(manifest, null, 2) + "\n");
  await writeFile(path.join(root, "scripts", "pack-boxes.json"), JSON.stringify(boxes, null, 2) + "\n");
  console.log(`\n${Object.keys(manifest).length} images → content/images.json`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
