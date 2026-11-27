/**
 * The ŚOLE cup cluster, modelled and printed in code (three.js), after the
 * Lounge video's hero: four takeaway cups overlapping in a loose arc, each tilted
 * its own way, with huge lettering wrapping round the body.
 *
 *   A  the hero, front, largest: burgundy, the gold ŚOLE wordmark, an ivory lid
 *   B  behind-left: ivory, burgundy "COFFEE"
 *   C  behind-right: charcoal, gold "BAR"
 *   D  far right, off the top and right edges: gold-beige, burgundy "BRUNCH"
 *
 * One model (a tapered paper cup, a rolled rim, a lid with a sip hole), one set
 * of lights (key from the upper left, soft shadows so the cups shade each other),
 * so the cluster never reads as a collage. Cups are placed in screen fractions,
 * so the composition holds for the desktop (16:9) and phone (4:5) frames; the
 * same scene renders the stills (scripts/render-cup.mjs).
 */
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  CapsuleGeometry,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  RepeatWrapping,
  SRGBColorSpace,
  Scene,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Layout = "desktop" | "phone";
export type ClusterState = { t: number; px: number; py: number; p: number };
export type CupScene = {
  render: (state: ClusterState) => void;
  resize: (width: number, height: number, dpr: number) => void;
  dispose: () => void;
};

/** the frames the stills are rendered at, and the hero's stage keeps */
export const FRAME = { desktop: 16 / 9, phone: 4 / 5 } as const;

const BURGUNDY = "#5b1220";
const GOLD = "#b08d57";
const IVORY = "#efe6d6";
const CHARCOAL = "#231d1b";
const BEIGE = "#c7a477";

const H = 2.95; // body height
const R_TOP = 0.98;
const R_BOTTOM = 0.74;
const CUP_H = 3.43; // base to the top of the lid

type Print = { body: string; ink: string; foil: boolean; text?: string; wordmark?: boolean; lid: number; rim: number };
type Place = { x: number; y: number; h: number; tilt: number; yaw: number; pitch: number; depth: number };
type CupSpec = { id: "A" | "B" | "C" | "D"; print: Print; place: Record<Layout, Place> };

/*
 * Where each cup sits: x / y = its centre in the frame (0–1, left→right, top→bottom),
 * h = its height as a share of the frame height, tilt = degrees (positive leans right),
 * yaw = radians turned so the lettering wraps away, pitch = radians (negative shows the base),
 * depth = distance from the camera (larger is further back).
 */
const CUPS: CupSpec[] = [
  {
    id: "D",
    print: { body: BEIGE, ink: BURGUNDY, foil: false, text: "BRUNCH", lid: 0x5b1220, rim: 0xb2915f },
    place: {
      desktop: { x: 0.955, y: 0.2, h: 0.6, tilt: 8, yaw: -0.55, pitch: 0.1, depth: 16 },
      phone: { x: 0.95, y: 0.13, h: 0.42, tilt: 8, yaw: -0.55, pitch: 0.1, depth: 16 },
    },
  },
  {
    id: "B",
    print: { body: IVORY, ink: BURGUNDY, foil: false, text: "COFFEE", lid: 0x2a2220, rim: 0xe2d6c2 },
    place: {
      desktop: { x: 0.395, y: 0.33, h: 0.55, tilt: 10, yaw: 0.5, pitch: -0.22, depth: 15 },
      phone: { x: 0.14, y: 0.33, h: 0.42, tilt: 10, yaw: 0.5, pitch: -0.2, depth: 15 },
    },
  },
  {
    id: "C",
    print: { body: CHARCOAL, ink: GOLD, foil: true, text: "BAR", lid: 0xeee5d6, rim: 0x2c2522 },
    place: {
      desktop: { x: 0.79, y: 0.63, h: 0.52, tilt: -12, yaw: 0.12, pitch: 0.06, depth: 14.5 },
      phone: { x: 0.86, y: 0.66, h: 0.4, tilt: -12, yaw: 0.12, pitch: 0.06, depth: 14.5 },
    },
  },
  {
    id: "A",
    print: { body: BURGUNDY, ink: GOLD, foil: true, wordmark: true, lid: 0xeee5d6, rim: 0x5d1322 },
    place: {
      desktop: { x: 0.585, y: 0.53, h: 0.7, tilt: -6, yaw: -0.1, pitch: 0.12, depth: 13 },
      phone: { x: 0.52, y: 0.55, h: 0.6, tilt: -6, yaw: -0.1, pitch: 0.12, depth: 13 },
    },
  },
];

async function loadImage(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  return img;
}

/** the site's Cormorant (the family name next/font generated), for the lettering */
function cormorant(): string {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-cormorant").trim();
  return family || "'Cormorant Garamond', 'Times New Roman', serif";
}

const W = 2048;
const HPX = 1024;
/** the canvas is 2:1 but the body is ~1.83:1 round: drawn shapes are widened by this to keep their proportions */
const WIDEN = (H / HPX) / ((Math.PI * (R_TOP + R_BOTTOM)) / W);

/** one cup's print: a colour map and a roughness (G) / metalness (B) map, so foil lettering catches the light */
function printCup(print: Print, wordmark: HTMLImageElement, font: string) {
  const colour = document.createElement("canvas");
  colour.width = W;
  colour.height = HPX;
  const c = colour.getContext("2d")!;
  const rough = document.createElement("canvas");
  rough.width = W;
  rough.height = HPX;
  const r = rough.getContext("2d")!;

  // paper, with a whisper of fibre so it doesn't read as plastic
  c.fillStyle = print.body;
  c.fillRect(0, 0, W, HPX);
  const base = c.getImageData(0, 0, 1, 1).data;
  const noise = c.createImageData(W, HPX);
  let seed = 7;
  for (let i = 0; i < noise.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = (seed / 2147483647 - 0.5) * 8;
    noise.data[i] = base[0] + v;
    noise.data[i + 1] = base[1] + v * 0.8;
    noise.data[i + 2] = base[2] + v * 0.7;
    noise.data[i + 3] = 255;
  }
  c.putImageData(noise, 0, 0);
  r.fillStyle = "rgb(0, 205, 0)"; // paper: rough, not metal
  r.fillRect(0, 0, W, HPX);

  const metal = print.foil ? "rgb(0, 100, 160)" : "rgb(0, 150, 0)"; // foil or a satin ink
  const ink = (draw: (ctx: CanvasRenderingContext2D) => void) => {
    c.fillStyle = print.ink;
    draw(c);
    r.fillStyle = metal;
    draw(r);
  };

  // the thin double rules, all the way round
  const rule = (y: number, h: number) => ink((ctx) => ctx.fillRect(0, y, W, h));
  rule(HPX * 0.07, 7);
  rule(HPX * 0.07 + 19, 3);
  rule(HPX * 0.93 - 22, 3);
  rule(HPX * 0.93 - 7, 7);

  // the lettering: huge (a third of the body or more), wide enough that it turns out of view round the curve
  const letters = document.createElement("canvas");
  letters.width = W;
  letters.height = HPX;
  const l = letters.getContext("2d")!;
  if (print.wordmark) {
    // the wordmark's capitals fill about half its box: this makes them ~a third of the body, ~63% of the way round
    const markH = HPX * 0.66;
    const markW = markH * (wordmark.naturalWidth / wordmark.naturalHeight) * WIDEN;
    l.drawImage(wordmark, W / 2 - markW / 2, HPX * 0.54 - markH / 2, markW, markH);
  } else if (print.text) {
    const capH = HPX * 0.37;
    let size = capH / 0.66;
    l.font = `600 ${size}px ${font}`;
    const spacing = 0.02;
    const measure = () => l.measureText(print.text!).width * WIDEN * (1 + spacing);
    // never more than ~78% of the way round (the ends turn out of view, as on the video's cups)
    const max = W * 0.78;
    if (measure() > max) {
      size *= max / measure();
      l.font = `600 ${size}px ${font}`;
    }
    l.textAlign = "center";
    l.textBaseline = "alphabetic";
    l.save();
    l.translate(W / 2, HPX * 0.56 + (size * 0.66) / 2);
    l.scale(WIDEN, 1);
    l.letterSpacing = `${(size * spacing).toFixed(1)}px`;
    l.fillText(print.text, 0, 0);
    l.restore();
  }
  // tint the letters with the ink, and mark them in the roughness/metal map
  const tint = (fill: string) => {
    const t = document.createElement("canvas");
    t.width = W;
    t.height = HPX;
    const tc = t.getContext("2d")!;
    tc.drawImage(letters, 0, 0);
    tc.globalCompositeOperation = "source-in";
    tc.fillStyle = fill;
    tc.fillRect(0, 0, W, HPX);
    return t;
  };
  c.drawImage(tint(print.ink), 0, 0);
  r.drawImage(tint(metal), 0, 0);
  return { colour, rough };
}

/** hand the main thread back between the heavy steps, so none of them is a long task */
const yieldToMain = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const LID_PROFILE = [
  [0.0, 3.17],
  [0.34, 3.17],
  [0.5, 3.18],
  [0.58, 3.22],
  [0.66, 3.33],
  [0.74, 3.405],
  [0.83, 3.425],
  [0.91, 3.39],
  [0.96, 3.3],
  [0.99, 3.2],
  [1.035, 3.15],
  [1.075, 3.13],
  [1.095, 3.09],
  [1.092, 3.02],
  [1.07, 2.95],
  [1.04, 2.925],
  [1.0, 2.92],
].map(([x, y]) => new Vector2(x, y));

export async function createCupScene(
  canvas: HTMLCanvasElement,
  { layout = "desktop" as Layout, wordmarkUrl = "/brand/wordmark-sole.svg", maxDpr = 1.5, shadowSize = 2048 } = {},
): Promise<CupScene> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: false });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  await yieldToMain();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.32;
  room.dispose();
  pmrem.dispose();

  const camera = new PerspectiveCamera(26, FRAME[layout], 0.1, 100);
  camera.position.set(0, 0, 0);
  camera.lookAt(0, 0, -1);

  // light from the upper left (it casts the cups' shadows on each other), a soft fill, a warm rim
  const key = new DirectionalLight(0xfff1e0, 3.3);
  key.position.set(-9, 10, -3);
  key.target.position.set(0, 0, -14.5);
  key.castShadow = true;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  key.shadow.camera.left = -11;
  key.shadow.camera.right = 11;
  key.shadow.camera.top = 9;
  key.shadow.camera.bottom = -9;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 40;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.035;
  key.shadow.radius = 7;
  key.shadow.blurSamples = 16;
  scene.add(key, key.target);
  const fill = new DirectionalLight(0xf4e6d6, 0.35);
  fill.position.set(8, 1, 6);
  scene.add(fill);
  const rim = new DirectionalLight(0xffe2c0, 1.1);
  rim.position.set(6, 5, -24);
  rim.target.position.set(0, 0, -14);
  scene.add(rim, rim.target);
  scene.add(new HemisphereLight(0xfff8ee, 0xc9b294, 0.28));

  await yieldToMain();
  const [wordmark] = await Promise.all([loadImage(wordmarkUrl), document.fonts?.load(`600 100px ${cormorant()}`, "BRUNCHOFAE")]);
  const font = cormorant();

  // the shared model
  const bodyGeo = new CylinderGeometry(R_TOP, R_BOTTOM, H, 128, 1, true, Math.PI, Math.PI * 2);
  const baseGeo = new CircleGeometry(R_BOTTOM, 64);
  const rimGeo = new TorusGeometry(R_TOP + 0.01, 0.045, 16, 128);
  const lidGeo = new LatheGeometry(LID_PROFILE, 128);
  const holeGeo = new CapsuleGeometry(0.048, 0.2, 6, 16);
  const holeMat = new MeshStandardMaterial({ color: 0x2b1a14, roughness: 0.6 });
  const textures: CanvasTexture[] = [];

  const cups: Array<{ group: Group; inner: Group; place: Place; phase: number }> = [];
  for (const [n, spec] of CUPS.entries()) {
    const { colour, rough } = printCup(spec.print, wordmark, font);
    const map = new CanvasTexture(colour);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    map.wrapS = RepeatWrapping;
    const roughMap = new CanvasTexture(rough);
    roughMap.wrapS = RepeatWrapping;
    textures.push(map, roughMap);

    const inner = new Group();
    inner.position.y = -CUP_H / 2; // the cup turns about its middle
    const body = new Mesh(bodyGeo, new MeshStandardMaterial({ map, roughnessMap: roughMap, metalnessMap: roughMap, roughness: 1, metalness: 1, side: DoubleSide }));
    body.position.y = H / 2;
    const base = new Mesh(baseGeo, new MeshStandardMaterial({ color: spec.print.rim, roughness: 0.85 }));
    base.rotation.x = Math.PI / 2;
    base.position.y = 0.002;
    const rimRoll = new Mesh(rimGeo, new MeshStandardMaterial({ color: spec.print.rim, roughness: 0.7 }));
    rimRoll.rotation.x = Math.PI / 2;
    rimRoll.position.y = H - 0.01;
    const lid = new Mesh(lidGeo, new MeshStandardMaterial({ color: spec.print.lid, roughness: 0.38, metalness: 0, side: DoubleSide }));
    const slot = new Group();
    slot.rotation.y = -0.42;
    const hole = new Mesh(holeGeo, holeMat);
    hole.rotation.z = Math.PI / 2;
    hole.scale.set(0.3, 1, 1);
    hole.position.set(0, 3.43, 0.8);
    slot.add(hole);
    for (const mesh of [body, base, rimRoll, lid]) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
    inner.add(body, base, rimRoll, lid, slot);
    const group = new Group();
    group.add(inner);
    scene.add(group);
    cups.push({ group, inner, place: spec.place[layout], phase: n * 1.7 });
    await yieldToMain();
  }

  /** place a cup from its screen fractions, at its depth */
  const place = (cup: (typeof cups)[number], state: ClusterState) => {
    const { place: p, phase } = cup;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const halfH = tan * p.depth;
    const halfW = halfH * camera.aspect;
    // the frame is always FRAME[layout] wide; a wider canvas (never, by design) would just show more
    const bob = Math.sin(state.t / 2600 + phase) * 0.012;
    const parallax = 1 - (p.depth - 13) * 0.18;
    const x = (p.x * 2 - 1) * halfW + state.px * 0.06 * parallax * halfW * 0.1;
    const y = (1 - 2 * (p.y + bob)) * halfH - state.py * 0.06 * parallax * halfH * 0.1 + state.p * halfH * 0.35;
    const scale = (p.h * 2 * halfH) / CUP_H;
    cup.group.position.set(x, y, -p.depth);
    cup.group.scale.setScalar(scale);
    const sway = Math.sin(state.t / 3400 + phase * 1.3) * 0.07;
    cup.group.rotation.set(p.pitch + state.py * 0.05, p.yaw + sway + state.px * 0.08 + state.p * 0.9 * (phase % 2 ? 1 : -1), (-p.tilt * Math.PI) / 180 + Math.sin(state.t / 4100 + phase) * 0.012, "ZXY");
  };

  await yieldToMain();
  for (const cup of cups) place(cup, { t: 0, px: 0, py: 0, p: 0 });
  // compile the shaders off the main thread where the browser can (KHR_parallel_shader_compile)
  await renderer.compileAsync(scene, camera);

  return {
    resize: (width, height, dpr) => {
      renderer.setPixelRatio(Math.min(dpr, maxDpr));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    render: (state) => {
      for (const cup of cups) place(cup, state);
      renderer.render(scene, camera);
    },
    dispose: () => {
      textures.forEach((t) => t.dispose());
      env.dispose();
      scene.traverse((node) => {
        if (node instanceof Mesh) {
          node.geometry.dispose();
          (node.material as MeshStandardMaterial).dispose();
        }
      });
      renderer.dispose();
    },
  };
}
