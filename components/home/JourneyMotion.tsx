"use client";

import { useEffect } from "react";
import { input, onTick } from "@/lib/ticker";

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Desktop: scrubs the tears with the scroll (one value per moment, written as
 * CSS variables; the halves move by transform only), on the shared rAF loop
 * and only while the section is on screen. Phones: marks each panel as it
 * comes into view so its CSS tear plays once. Reduced motion: nothing moves.
 */
export function JourneyMotion() {
  useEffect(() => {
    const section = document.getElementById("journey");
    if (!section) return;
    const articles = [...section.querySelectorAll<HTMLElement>(".moment")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (!window.matchMedia("(min-width: 900px)").matches) {
      // each panel stays shut until it comes into view (without this script they are simply open)
      section.setAttribute("data-armed", "");
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.setAttribute("data-in", "");
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.28 },
      );
      articles.forEach((article) => observer.observe(article));
      return () => observer.disconnect();
    }

    section.setAttribute("data-mode", "scrub");
    let top = 0;
    let span = 1;
    const measure = () => {
      top = section.getBoundingClientRect().top + window.scrollY;
      span = Math.max(1, section.offsetHeight - window.innerHeight);
    };
    measure();
    const steps = articles.length - 1;
    let active = -1;
    let last = -1;
    const tick = () => {
      const p = Math.max(0, Math.min(1, (input.scrollY - top) / span)) * steps;
      if (p === last) return;
      last = p;
      let reached = 0;
      for (let k = 0; k < steps; k++) {
        // each tear: a short hold, the tear, a short hold
        const t = Math.max(0, Math.min(1, (p - k - 0.18) / 0.64));
        const e = ease(t);
        articles[k].style.setProperty("--t", e.toFixed(4));
        articles[k].style.setProperty("--lo", (1 - Math.min(1, t * 2.2)).toFixed(3));
        if (t >= 0.5) reached = k + 1;
      }
      if (reached !== active) {
        active = reached;
        section.setAttribute("data-active", String(active));
      }
    };
    let unsubscribe: (() => void) | null = null;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !unsubscribe) {
        measure();
        unsubscribe = onTick(tick);
      }
      else if (!entry.isIntersecting && unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
    });
    observer.observe(section);
    window.addEventListener("resize", measure, { passive: true });
    void document.fonts?.ready.then(measure);
    tick();
    return () => {
      unsubscribe?.();
      observer.disconnect();
      window.removeEventListener("resize", measure);
      section.removeAttribute("data-mode");
    };
  }, []);
  return null;
}
