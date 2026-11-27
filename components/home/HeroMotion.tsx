"use client";

import { useEffect } from "react";
import { input, onTick } from "@/lib/ticker";

type Scene = Awaited<ReturnType<typeof import("@/lib/cup/scene").createCupScene>>;

/**
 * The hero's motion, desktop only: the three.js cup cluster (loaded after the
 * intro, on the visitor's first move and an idle moment) takes over from its
 * identical still; the cups bob and sway slowly, lean towards the pointer and
 * turn as the hero scrolls away; the bean half and the shards drift with the
 * pointer (12px at most). One rAF loop (lib/ticker), only while the hero is on
 * screen and the tab is visible. Phones, reduced motion and low-memory devices
 * keep the pre-rendered still and no per-frame script at all.
 *
 * `/?cup=still&layout=desktop|phone` renders a still itself (scripts/render-cup.mjs).
 */
export function HeroMotion() {
  useEffect(() => {
    const hero = document.getElementById("hero");
    const art = hero?.querySelector<HTMLElement>(".hero-art");
    const stage = hero?.querySelector<HTMLElement>(".hero-stage");
    if (!hero || !art || !stage) return;

    const params = new URLSearchParams(window.location.search);
    if (params.get("cup") === "still") {
      void renderStill(params.get("layout") === "phone" ? "phone" : "desktop");
      return;
    }

    let visible = true;
    let unsubscribe: (() => void) | null = null;
    let scene: Scene | null = null;
    let disposed = false;
    let heroH = hero.offsetHeight;
    let stageW = stage.clientWidth;
    let stageH = stage.clientHeight;
    const smooth = { x: 0, y: 0, p: 0 };

    const motion =
      window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) >= 4;

    let t0 = 0;
    const tick = (now: number) => {
      smooth.x += (input.px - smooth.x) * 0.06;
      smooth.y += (input.py - smooth.y) * 0.06;
      const p = Math.max(0, Math.min(1, input.scrollY / heroH));
      smooth.p += (p - smooth.p) * 0.18;
      art.style.setProperty("--mx", smooth.x.toFixed(4));
      art.style.setProperty("--my", smooth.y.toFixed(4));
      art.style.setProperty("--hp", smooth.p.toFixed(4));
      if (scene) {
        if (!t0) t0 = now;
        scene.render({ t: now - t0, px: smooth.x, py: smooth.y, p: smooth.p });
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
      stageW = stage.clientWidth;
      stageH = stage.clientHeight;
      scene?.resize(stageW, stageH, window.devicePixelRatio);
    });
    sizes.observe(stage);
    sizes.observe(hero);

    if (!motion)
      return () => {
        observer.disconnect();
        sizes.disconnect();
      };

    const load = async () => {
      if (disposed) return;
      try {
        const { createCupScene } = await import("@/lib/cup/scene");
        if (disposed) return;
        const canvas = document.createElement("canvas");
        canvas.className = "hero-canvas";
        stage.append(canvas);
        scene = await createCupScene(canvas, { layout: "desktop", maxDpr: 1.25, shadowSize: 1024 });
        if (disposed) return scene.dispose();
        scene.resize(stageW, stageH, window.devicePixelRatio);
        scene.render({ t: 0, px: 0, py: 0, p: 0 });
        // the first frame is up: cross over from the still
        requestAnimationFrame(() => stage.setAttribute("data-live", ""));
      } catch {
        /* no WebGL: the still stays */
      }
    };
    // the 3D cups replace an identical still, so they wait for the visitor's first move (or key, or wheel)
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
      stage.querySelector(".hero-canvas")?.remove();
      stage.removeAttribute("data-live");
    };
  }, []);
  return null;
}

/** A still: the cluster at rest, on a transparent canvas, for the build to capture. */
let stillStarted = false;
async function renderStill(layout: "desktop" | "phone") {
  if (stillStarted) return;
  stillStarted = true;
  document.documentElement.setAttribute("data-cup-still", "");
  const { createCupScene, FRAME } = await import("@/lib/cup/scene");
  const canvas = document.createElement("canvas");
  canvas.id = "cup-still-canvas";
  const w = layout === "desktop" ? 1600 : 800;
  const h = Math.round(w / FRAME[layout]);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  document.body.append(canvas);
  const scene = await createCupScene(canvas, { layout, maxDpr: 1.5, shadowSize: 4096 });
  scene.resize(w, h, 1.5);
  scene.render({ t: 0, px: 0, py: 0, p: 0 });
  canvas.setAttribute("data-ready", "");
}
