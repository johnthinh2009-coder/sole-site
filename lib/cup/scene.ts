/**
 * The ŚOLE takeaway cup, modelled and printed in code (three.js).
 *
 * A slightly tapered paper cup with a rolled rim and an ivory lid with a sip
 * hole. The print is drawn on a canvas: burgundy paper, a thin gold double rule
 * near the top and the bottom, the gold ŚOLE wordmark in the middle and a small
 * ◆ under it. The gold is foil (metallic, smoother) through a roughness/metal map.
 * Light from the upper left. The page draws the contact shadow and the counter.
 *
 * Loaded lazily (desktop only); the same scene renders the still used on phones
 * and as the first paint (scripts/render-cup.mjs).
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

export type CupPose = { yaw: number; pitch: number; roll: number };
export type CupScene = {
  render: (pose: CupPose) => void;
  resize: (width: number, height: number, dpr: number) => void;
  dispose: () => void;
};

/** the canvas box is this wide for its height (the hero and the still share it) */
export const CUP_ASPECT = 0.78;

const BURGUNDY = "#5b1220";
const GOLD = "#b08d57";

const H = 2.95; // body height
const R_TOP = 0.98;
const R_BOTTOM = 0.74;

async function loadWordmark(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  return img;
}

/** the print: colour map and a roughness (G) / metalness (B) map for the foil */
function printCup(wordmark: HTMLImageElement) {
  const W = 2048;
  const Hpx = 1024;
  const colour = document.createElement("canvas");
  colour.width = W;
  colour.height = Hpx;
  const c = colour.getContext("2d")!;
  const rough = document.createElement("canvas");
  rough.width = W;
  rough.height = Hpx;
  const r = rough.getContext("2d")!;

  // paper: burgundy, with a whisper of fibre so it doesn't read as plastic
  c.fillStyle = BURGUNDY;
  c.fillRect(0, 0, W, Hpx);
  const noise = c.createImageData(W, Hpx);
  let seed = 7;
  for (let i = 0; i < noise.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = (seed / 2147483647 - 0.5) * 9;
    noise.data[i] = 91 + v;
    noise.data[i + 1] = 18 + v * 0.5;
    noise.data[i + 2] = 32 + v * 0.6;
    noise.data[i + 3] = 255;
  }
  c.putImageData(noise, 0, 0);
  r.fillStyle = "rgb(0, 210, 0)"; // paper: rough, not metal
  r.fillRect(0, 0, W, Hpx);

  const foil = (draw: (ctx: CanvasRenderingContext2D) => void) => {
    c.fillStyle = GOLD;
    c.strokeStyle = GOLD;
    draw(c);
    r.fillStyle = "rgb(0, 105, 150)"; // foil: smoother, part metallic
    r.strokeStyle = "rgb(0, 105, 150)";
    draw(r);
  };

  // the double rules, all the way round
  const rule = (y: number, h: number) => foil((ctx) => ctx.fillRect(0, y, W, h));
  rule(Hpx * 0.075, 7);
  rule(Hpx * 0.075 + 20, 3);
  rule(Hpx * 0.925 - 23, 3);
  rule(Hpx * 0.925 - 7, 7);

  // the wordmark: the circumference is ~1.83× the height, so the canvas's 2:1 is squashed by that much
  const circ = Math.PI * (R_TOP + R_BOTTOM);
  const stretch = (circ / W) / (H / Hpx);
  const markW = W * 0.205;
  const markH = (markW * (wordmark.naturalHeight / wordmark.naturalWidth)) * stretch;
  const mx = W / 2 - markW / 2;
  const my = Hpx * 0.45 - markH / 2;
  const tinted = document.createElement("canvas");
  tinted.width = Math.ceil(markW);
  tinted.height = Math.ceil(markH);
  const t = tinted.getContext("2d")!;
  t.drawImage(wordmark, 0, 0, markW, markH);
  t.globalCompositeOperation = "source-in";
  t.fillStyle = GOLD;
  t.fillRect(0, 0, markW, markH);
  c.drawImage(tinted, mx, my);
  t.globalCompositeOperation = "source-in";
  t.fillStyle = "rgb(0, 105, 150)";
  t.fillRect(0, 0, markW, markH);
  r.drawImage(tinted, mx, my);

  // the ◆, on a short hairline either side
  const dy = my + markH + Hpx * 0.07;
  const ds = 13;
  foil((ctx) => {
    ctx.beginPath();
    ctx.moveTo(W / 2, dy - ds * stretch);
    ctx.lineTo(W / 2 + ds, dy);
    ctx.lineTo(W / 2, dy + ds * stretch);
    ctx.lineTo(W / 2 - ds, dy);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(W / 2 - ds - 120, dy - 1.5, 100, 3);
    ctx.fillRect(W / 2 + ds + 20, dy - 1.5, 100, 3);
  });

  return { colour, rough };
}

/** hand the main thread back between the heavy steps, so none of them is a long task */
const yieldToMain = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export async function createCupScene(canvas: HTMLCanvasElement, { wordmarkUrl = "/brand/wordmark-sole.svg", maxDpr = 1.5 } = {}): Promise<CupScene> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power", preserveDrawingBuffer: false });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  await yieldToMain();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.3;
  room.dispose();
  pmrem.dispose();

  // light from the upper left, a soft fill from the right, a little warm bounce from the counter
  const key = new DirectionalLight(0xfff1e0, 3.4);
  key.position.set(-7, 6.5, 5);
  scene.add(key);
  const fill = new DirectionalLight(0xf4e6d6, 0.28);
  fill.position.set(6, 1.5, 4);
  scene.add(fill);
  const rim = new DirectionalLight(0xffe2c0, 1.3);
  rim.position.set(5, 4, -5);
  scene.add(rim);
  scene.add(new HemisphereLight(0xfff8ee, 0xc9b294, 0.22));

  const camera = new PerspectiveCamera(19, CUP_ASPECT, 0.1, 100);
  camera.position.set(0, 4.5, 13.1);
  camera.lookAt(0, 1.62, 0);

  await yieldToMain();
  const wordmark = await loadWordmark(wordmarkUrl);
  const { colour, rough } = printCup(wordmark);
  await yieldToMain();
  const map = new CanvasTexture(colour);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  map.wrapS = RepeatWrapping;
  const roughMap = new CanvasTexture(rough);
  roughMap.wrapS = RepeatWrapping;

  const cup = new Group();
  // the body: the front of the cup (+z, towards the camera) is the middle of the print
  const paper = new MeshStandardMaterial({ map, roughnessMap: roughMap, metalnessMap: roughMap, roughness: 1, metalness: 1, side: DoubleSide });
  const body = new Mesh(new CylinderGeometry(R_TOP, R_BOTTOM, H, 128, 1, true, Math.PI, Math.PI * 2), paper);
  body.position.y = H / 2;
  cup.add(body);
  const base = new Mesh(new CircleGeometry(R_BOTTOM, 64), new MeshStandardMaterial({ color: 0x4a0f1a, roughness: 0.85 }));
  base.rotation.x = Math.PI / 2;
  base.position.y = 0.002;
  cup.add(base);
  // the rolled rim
  const rimMat = new MeshStandardMaterial({ color: 0x5d1322, roughness: 0.7 });
  const rimRoll = new Mesh(new TorusGeometry(R_TOP + 0.01, 0.045, 16, 128), rimMat);
  rimRoll.rotation.x = Math.PI / 2;
  rimRoll.position.y = H - 0.01;
  cup.add(rimRoll);

  // the lid: satin ivory plastic, a skirt over the rim, a raised drinking ring, a recessed centre
  const lidMat = new MeshStandardMaterial({ color: 0xeee5d6, roughness: 0.38, metalness: 0, side: DoubleSide });
  const lidProfile = [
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
  const lid = new Mesh(new LatheGeometry(lidProfile, 128), lidMat);
  cup.add(lid);
  // the sip hole: a short slot on the drinking ring, turned a little towards the light
  const slot = new Group();
  const angle = -0.42;
  slot.rotation.y = angle;
  const hole = new Mesh(new CapsuleGeometry(0.048, 0.2, 6, 16), new MeshStandardMaterial({ color: 0x2b1a14, roughness: 0.6 }));
  hole.rotation.z = Math.PI / 2;
  hole.scale.set(0.3, 1, 1);
  hole.position.set(0, 3.43, 0.8);
  slot.add(hole);
  cup.add(slot);

  scene.add(cup);
  await yieldToMain();
  // compile the shaders off the main thread where the browser can (KHR_parallel_shader_compile)
  await renderer.compileAsync(scene, camera);

  const resize = (width: number, height: number, dpr: number) => {
    renderer.setPixelRatio(Math.min(dpr, maxDpr));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  return {
    resize,
    render: ({ yaw, pitch, roll }) => {
      cup.rotation.set(pitch, yaw, roll);
      renderer.render(scene, camera);
    },
    dispose: () => {
      map.dispose();
      roughMap.dispose();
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
