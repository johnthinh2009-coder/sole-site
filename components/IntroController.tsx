"use client";

import { useEffect } from "react";

/** How long the overlay stays before it is taken away for good (the CSS has finished by then). */
export const INTRO_MS = 1700;

/**
 * Ends the intro: when its time is up, or at once on any click, scroll, touch
 * or key press. The animation itself is pure CSS, so nothing waits on this.
 */
export function IntroController() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "play") return;
    const events = ["pointerdown", "keydown", "wheel", "touchmove", "scroll"] as const;
    const finish = () => {
      root.dataset.intro = "done";
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, finish));
    };
    const timer = window.setTimeout(finish, INTRO_MS);
    events.forEach((name) => window.addEventListener(name, finish, { passive: true, once: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, finish));
    };
  }, []);
  return null;
}
