"use client";

import { useEffect, useRef } from "react";
import type { ImageAsset } from "@/lib/content";

/**
 * The top of /about: one tall lit arch on the burgundy wall. The LED edge-line
 * draws around it once; inside is the venue's white fluted counter with its
 * gold lettering, and as the page scrolls the arch opens out until the counter
 * runs the full width. Only clip-path and transform change, driven by one
 * scroll value written per frame; with reduced motion the arch simply stays.
 */
export function AboutOpening({ image, kicker, title }: { image: ImageAsset; kicker: string; title: string }) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.dataset.mode = "scroll";
    let frame = 0;
    let top = 0;
    let distance = 1;
    let visible = true;
    const update = () => {
      frame = 0;
      const p = Math.max(0, Math.min(1, (window.scrollY - top) / distance));
      root.style.setProperty("--p", p.toFixed(4));
    };
    // positions are measured on load and resize only, never while scrolling
    const measure = () => {
      top = root.getBoundingClientRect().top + window.scrollY;
      distance = Math.max(1, root.offsetHeight - window.innerHeight);
      update();
    };
    const onScroll = () => {
      if (!frame && visible) frame = window.requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(root);
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const srcSet = (ext: string) => image.widths.map((w) => `${image.file}-${w}.${ext} ${w}w`).join(", ");
  return (
    <section ref={rootRef} className="about-open on-dark" aria-labelledby="about-title" data-testid="about-opening">
      <div className="about-open-pin">
        <div className="about-open-copy container">
          <p className="caps caps--gold">{kicker}</p>
          <h1 id="about-title" className="display about-title">
            {title}
          </h1>
        </div>
        <div className="about-band">
          <picture className="about-band-photo">
            <source type="image/avif" srcSet={srcSet("avif")} sizes="(max-width: 767px) 220vw, 100vw" />
            <source type="image/webp" srcSet={srcSet("webp")} sizes="(max-width: 767px) 220vw, 100vw" />
            <img src={`${image.file}-${image.widths.at(-1)}.webp`} width={image.width} height={image.height} alt={image.alt} fetchPriority="high" decoding="async" />
          </picture>
          {/* the LED edge-line of the alcove */}
          <svg className="about-led" viewBox="0 0 100 162.3" aria-hidden="true">
            <path d="M1 162.3V50A49 49 0 0 1 99 50V162.3" pathLength="1" />
          </svg>
        </div>
      </div>
    </section>
  );
}
