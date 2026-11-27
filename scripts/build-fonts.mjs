/**
 * Font subsetter:  node scripts/build-fonts.mjs
 *
 * Cuts Cormorant Garamond (500, 600, 600 italic) and Jost (400, 500) down to
 * Basic Latin + Latin-1 + the few extras the site uses, ALWAYS including
 * Ś (U+015A) so the name never falls back to another face. Writes woff2 files
 * to app/fonts/, which app/layout.tsx loads with next/font/local.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = (family, style) =>
  path.join(root, "node_modules", "@expo-google-fonts", family, style, `${family === "jost" ? "Jost" : "CormorantGaramond"}_${style}.ttf`);
const out = path.join(root, "app", "fonts");

// Basic Latin, Latin-1 Supplement, then: Ś ś, dashes, quotes, bullet, ellipsis, arrows, diamond, primes
let text = "";
for (let c = 0x20; c <= 0x7e; c++) text += String.fromCodePoint(c);
for (let c = 0xa0; c <= 0xff; c++) text += String.fromCodePoint(c);
text += "Śś–—‘’“”•…←→◆′″";

const faces = [
  ["cormorant-garamond", "500Medium", "cormorant-500.woff2"],
  ["cormorant-garamond", "600SemiBold", "cormorant-600.woff2"],
  ["cormorant-garamond", "600SemiBold_Italic", "cormorant-600-italic.woff2"],
  ["jost", "400Regular", "jost-400.woff2"],
  ["jost", "500Medium", "jost-500.woff2"],
];

// the hero's printed lettering only: one weight heavier, capitals and Ś
faces.push(["cormorant-garamond", "700Bold", "cormorant-700-caps.woff2", "ABCDEFGHIJKLMNOPQRSTUVWXYZŚ"]);

await mkdir(out, { recursive: true });
for (const [family, style, file, only] of faces) {
  const subset = await subsetFont(await readFile(src(family, style)), only ?? text, { targetFormat: "woff2" });
  await writeFile(path.join(out, file), subset);
  console.log(`${file}  ${(subset.length / 1024).toFixed(1)} KB`);
}
