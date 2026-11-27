"use client";

import { useEffect } from "react";
import { input, onTick } from "@/lib/ticker";

type Scene = Awaited<ReturnType<typeof import("@/lib/cup/scene").createCupScene>>;

const TAU = Math.PI * 2;
const deg = (d: number) => (d * Math.PI) / 180;

/**
 * The hero's motion, desktop only: the three.js cup (loaded after the intro,
 * on the visitor's first move and an idle moment) turns slowly (±18°), tilts towards the pointer
 * (10° at most) and makes a half turn as it lifts away with the scroll; the
 * bean halves and shards drift with the pointer (12px at most). One rAF loop
 * (lib/ticker), only while the hero is on screen and the tab is visible.
 * Phones, reduced motion and low-memory devices keep the pre-rendered still
 * and no per-frame script at all.
 *
 * `/?cup=still` renders the still itself (scripts/render-cup.mjs).
 */
export function HeroMotion() {
  useEffect(() => {
    const hero = document.getElementById("hero");
    const art = hero?.querySelector<HTMLElement>(".hero-art");
    const box = hero?.querySelector<HTMLElement>(".cup-box");
    if (!hero || !art || !box) return;

    if (new URLSearchParams(window.location.search).get("cup") === "still") {
      void renderStill();
      return;
    }

    let visible = true;
    let unsubscribe: (() => void) | null = null;
    let scene: Scene | null = null;
    let disposed = false;
    let heroH = hero.offsetHeight;
    let boxW = box.clientWidth;
    let boxH = box.clientHeight;
    const smooth = { x: 0, y: 0, p: 0 };
    let t0 = 0;

    const motion =
      window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) >= 4;

    const tick = (now: number) => {
      if (!t0) t0 = now;
      smooth.x += (input.px - smooth.x) * 0.06;
      smooth.y += (input.py - smooth.y) * 0.06;
      const p = Math.max(0, Math.min(1, input.scrollY / heroH));
      smooth.p += (p - smooth.p) * 0.18;
      art.style.setProperty("--mx", smooth.x.toFixed(4));
      art.style.setProperty("--my", smooth.y.toFixed(4));
      art.style.setProperty("--hp", smooth.p.toFixed(4));
      if (scene) {
        const idle = deg(18) * Math.sin(((now - t0) / 9000) * TAU);
        scene.render({ yaw: idle + smooth.p * Math.PI + smooth.x * deg(4), pitch: smooth.y * deg(6), roll: -smooth.x * deg(7) });
      }
    };
    const attach = () => {
      if (motion && visible && !unsubscribe) unsubscribe = onTick(tick);
    };
    const detach = () => {
      unsubscribe?.();
      unsubscribe = null;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      hero.toggleAttribute("data-offscreen", !visible);
      if (visible) attach();
      else detach();
    });
    observer.observe(hero);

    const sizes = new ResizeObserver(() => {
      heroH = hero.offsetHeight;
      boxW = box.clientWidth;
      boxH = box.clientHeight;
      scene?.resize(boxW, boxH, window.devicePixelRatio);
    });
    sizes.observe(box);
    sizes.observe(hero);

    if (!motion) return () => {
      observer.disconnect();
      sizes.disconnect();
    };

    const load = async () => {
      if (disposed) return;
      try {
        const { createCupScene } = await import("@/lib/cup/scene");
        if (disposed) return;
        const canvas = document.createElement("canvas");
        canvas.className = "cup-canvas";
        box.append(canvas);
        scene = await createCupScene(canvas);
        if (disposed) return scene.dispose();
        scene.resize(boxW, boxH, window.devicePixelRatio);
        scene.render({ yaw: 0, pitch: 0, roll: 0 });
        // the first frame is up: cross over from the still
        requestAnimationFrame(() => box.setAttribute("data-live", ""));
      } catch {
        /* no WebGL: the still stays */
      }
    };
    // the 3D cup replaces an identical still, so it waits for the visitor's first move (or key, or wheel)
    // and an idle moment: nothing heavy runs while the page is loading
    const wake = ["pointermove", "wheel", "keydown", "scroll"] as const;
    const onFirstInput = () => {
      wake.forEach((name) => window.removeEventListener(name, onFirstInput));
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (idle) idle(() => void load(), { timeout: 1500 });
      else window.setTimeout(() => void load(), 300);
    };
    const start = () => {
      attach();
      wake.forEach((name) => window.addEventListener(name, onFirstInput, { passive: true }));
    };
    if (document.documentElement.dataset.intro === "play") window.addEventListener("sole:intro", start, { once: true });
    else start();

    return () => {
      disposed = true;
      window.removeEventListener("sole:intro", start);
      wake.forEach((name) => window.removeEventListener(name, onFirstInput));
      detach();
      observer.disconnect();
      sizes.disconnect();
      scene?.dispose();
      box.querySelector(".cup-canvas")?.remove();
      box.removeAttribute("data-live");
    };
  }, []);
  return null;
}

/** The still: the scene at rest, on a transparent canvas, for the build to capture. */
let stillStarted = false;
async function renderStill() {
  if (stillStarted) return;
  stillStarted = true;
  document.documentElement.setAttribute("data-cup-still", "");
  const { createCupScene, CUP_ASPECT } = await import("@/lib/cup/scene");
  const canvas = document.createElement("canvas");
  canvas.id = "cup-still-canvas";
  const h = 1000;
  const w = Math.round(h * CUP_ASPECT);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  document.body.append(canvas);
  const scene = await createCupScene(canvas, { maxDpr: 1.4 });
  scene.resize(w, h, 1.4);
  scene.render({ yaw: 0, pitch: 0, roll: 0 });
  canvas.setAttribute("data-ready", "");
}
