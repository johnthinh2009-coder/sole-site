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

const ellipse = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
/* ───────────── small helpers ───────────── */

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
    if (id === "pack-spritz") {
      // the glass floats on its own: the paper napkin under its foot is cut away (the foot itself is kept).
      // The box keeps the trimmed left/top/width, so the lettering's coordinates stay the same.
      const box = { left: 81, top: 58, width: 1034, height: 1722 };
      const { width, height } = await sharp(gpt(id)).metadata();
      const keep = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#000"/><g fill="#fff"><rect x="0" y="0" width="${width}" height="1462"/><path d="M552 1440L618 1440L672 1562L512 1562Z"/>${ellipse(584, 1660, 294, 114)}</g></svg>`,
      );
      const mask = await sharp(keep).blur(1.4).extractChannel(0).raw().toBuffer();
      const rgba = await sharp(gpt(id)).ensureAlpha().raw().toBuffer();
      for (let i = 0; i < width * height; i++) rgba[i * 4 + 3] = Math.round((rgba[i * 4 + 3] * mask[i]) / 255);
      boxes[id] = box;
      await emit(id, sharp(rgba, { raw: { width, height, channels: 4 } }).extract(box), { alt, source: "ai-demo", note: DEMO_NOTE }, widths, { alpha: true });
      continue;
    }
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

  /* 5. the venue: the lit arch (home story) and the fluted counter (about). No faces, no CCTV dome.
        From the sharpened copies of the venue's own photos (same framing as _reference/interior, 5.78× and 2.11× larger). */
  console.log("venue");
  await emit(
    "venue-arch",
    sharp(gpt("enh-interior-arches")).extract({ left: 139, top: 162, width: 1803, height: 2705 }).modulate({ brightness: 1.03, saturation: 1.04 }),
    { alt: "The burgundy wall at ŚOLE with its lit arched alcoves", source: "venue", note: "From the venue's own Instagram story (sharpened copy)" },
    [320, 640, 960],
  );
  await emit(
    "venue-counter",
    sharp(gpt("enh-interior-counter")).extract({ left: 0, top: 2342, width: 1776, height: 634 }).modulate({ brightness: 1.02 }),
    { alt: "The white fluted counter at ŚOLE with its gold lettering", source: "venue", note: "From the venue's own Instagram story (sharpened copy)" },
    [480, 840, 1280, 1776],
  );

  /* 5b. the wax seal: blank burgundy wax, the Ś is embossed on it in code */
  {
    const { pipeline } = await trimmed(gpt("wax-seal-blank"), 2);
    await emit("wax-seal", pipeline, { alt: "", source: "ai-demo", note: DEMO_NOTE }, [72, 144, 216, 320], { alpha: true });
  }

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
