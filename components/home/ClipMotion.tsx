"use client";

import { useEffect } from "react";
import { input, onTick } from "@/lib/ticker";

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Drives the clip stage from one scroll value: --p goes 0 → 1 over the first
 * screen of scrolling (eased), and the CSS moves every cup, sticker and line by
 * transform/opacity from it. On fine pointers the cups also drift with the
 * pointer (--mx/--my, 10px at most). One rAF loop (lib/ticker), only while the
 * stage is on screen; nothing per frame once it has settled. Reduced motion:
 * no in-between, the stage switches at the halfway point.
 */
export function ClipMotion() {
  useEffect(() => {
    const stage = document.getElementById("clip");
    const pin = stage?.querySelector<HTMLElement>(".clip-pin");
    if (!stage || !pin) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = window.matchMedia("(pointer: fine)").matches && !reduced;
    // phones: a shorter move (half a screen), so nothing stays pinned for long
    const spanFor = () => Math.max(1, window.innerHeight * (window.innerWidth < 768 ? 0.55 : 0.95));
    let span = spanFor();
    const smooth = { x: 0, y: 0 };
    let lastP = -1;
    let lastX = 9;
    let lastY = 9;

    const tick = () => {
      const raw = Math.max(0, Math.min(1, input.scrollY / span));
      const p = reduced ? (raw > 0.5 ? 1 : 0) : ease(raw);
      if (Math.abs(p - lastP) > 0.0005) {
        lastP = p;
        pin.style.setProperty("--p", p.toFixed(4));
        pin.toggleAttribute("data-moving", p > 0 && p < 1);
        pin.toggleAttribute("data-sauce", p > 0.55);
      }
      if (pointer) {
        smooth.x += (input.px - smooth.x) * 0.07;
        smooth.y += (input.py - smooth.y) * 0.07;
        if (Math.abs(smooth.x - lastX) > 0.002 || Math.abs(smooth.y - lastY) > 0.002) {
          lastX = smooth.x;
          lastY = smooth.y;
          pin.style.setProperty("--mx", smooth.x.toFixed(3));
          pin.style.setProperty("--my", smooth.y.toFixed(3));
        }
      }
    };

    let stop: (() => void) | null = null;
    const observer = new IntersectionObserver(([entry]) => {
      stage.toggleAttribute("data-offscreen", !entry.isIntersecting);
      if (entry.isIntersecting && !stop) stop = onTick(tick);
      else if (!entry.isIntersecting && stop) {
        stop();
        stop = null;
      }
    });
    observer.observe(stage);
    const resize = () => {
      span = spanFor();
    };
    window.addEventListener("resize", resize, { passive: true });
    tick();
    return () => {
      stop?.();
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);
  return null;
}
