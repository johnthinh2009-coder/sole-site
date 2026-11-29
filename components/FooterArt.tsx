"use client";

import { useEffect, useRef } from "react";

/** small brass line drawings, 24-unit boxes: a cup, a spritz glass, a croissant, an olive sprig, beans */
const ICONS = {
  cup: "M5 9h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9ZM16 10h1.5a2.5 2.5 0 0 1 0 5H16M3 20h16M9 4c0 1 1 1.5 1 2.5M12 4c0 1 1 1.5 1 2.5",
  spritz: "M6 3h12l-1 7a5 5 0 0 1-10 0L6 3ZM7 7h10M12 15v6M8 21h8M15 3l3-2",
  croissant: "M3 15c2-6 6-9 9-9s7 3 9 9c-2 1-4 1-5 0-1 2-3 3-4 3s-3-1-4-3c-1 1-3 1-5 0ZM9 8l1 7M15 8l-1 7M12 6v10",
  olive: "M4 20C8 14 13 9 20 4M9 15c-2-1-3-3-2-5 2 0 3 2 2 5ZM13 11c-1-2 0-4 2-5 1 2 0 4-2 5ZM16 7c2 0 4 1 4 3-2 0-4-1-4-3Z",
  beans: "M7 4c3 0 5 3 5 6s-2 6-5 6-5-3-5-6 2-6 5-6ZM7 4c-1 3 1 9 0 12M17 8c3 0 5 3 5 6s-2 6-5 6-5-3-5-6 2-6 5-6ZM17 8c-1 3 1 9 0 12",
} as const;
type Icon = keyof typeof ICONS;
/** where each one sits (% of the footer's top section), how big, how far it drifts; the last three are desktop only */
const PLACES: Array<{ icon: Icon; x: number; y: number; size: number; drift: number }> = [
  { icon: "cup", x: 8, y: 70, size: 56, drift: 10 },
  { icon: "spritz", x: 90, y: 16, size: 64, drift: -12 },
  { icon: "olive", x: 52, y: 8, size: 48, drift: 8 },
  { icon: "croissant", x: 30, y: 84, size: 60, drift: -8 },
  { icon: "beans", x: 72, y: 78, size: 44, drift: 12 },
  { icon: "cup", x: 96, y: 62, size: 40, drift: -6 },
];

/**
 * Behind the footer's words: two big brass line arches (the shop's lit arches), a soft warm glow inside each,
 * and a few small brass line drawings drifting a little as the footer scrolls in. All at 6–10% opacity, so
 * the text keeps its contrast. Phones: one arch, three drawings. Reduced motion: still.
 */
export function FooterArt() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let visible = false;
    const paint = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight));
      el.style.setProperty("--d", p.toFixed(3));
    };
    const onScroll = () => {
      if (visible && !frame) frame = requestAnimationFrame(paint);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      onScroll();
    });
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return (
    <div ref={ref} className="ft-art" aria-hidden="true">
      <svg className="ft-arches" viewBox="0 0 600 400" preserveAspectRatio="xMidYMax meet">
        <defs>
          <radialGradient id="ft-glow" cx="50%" cy="70%" r="60%">
            <stop offset="0" stopColor="#e8b987" stopOpacity="0.16" />
            <stop offset="1" stopColor="#e8b987" stopOpacity="0" />
          </radialGradient>
        </defs>
        {[150, 450].map((cx, i) => (
          <g key={cx} className={i ? "ft-arch ft-arch--2" : "ft-arch"}>
            <path d={`M${cx - 120} 400V170a120 120 0 0 1 240 0V400Z`} fill="url(#ft-glow)" />
            <path d={`M${cx - 120} 400V170a120 120 0 0 1 240 0V400`} fill="none" stroke="#b08d57" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
      </svg>
      {PLACES.map((p, i) => (
        <svg
          key={i}
          className={`ft-icon${i >= 3 ? " ft-icon--wide" : ""}`}
          viewBox="0 0 24 24"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size, ["--k" as string]: p.drift }}
        >
          <path d={ICONS[p.icon]} fill="none" stroke="#b08d57" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </div>
  );
}
