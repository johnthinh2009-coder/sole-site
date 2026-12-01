"use client";

import { useEffect, useRef } from "react";
import { Picture } from "@/components/Picture";
import type { ImageAsset } from "@/lib/content";

const storefront: ImageAsset = {
  id: "illustrated-storefront",
  file: "/venue/illustrated-storefront",
  width: 1536,
  height: 826,
  widths: [640, 1024, 1536],
  alt: "Illustration of ŚOLE’s glazed storefront, warm café interior and woven outdoor chairs",
  source: "rendered",
  demo: false,
};

export function FooterArtwork() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const art = ref.current;
    if (!art || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      art.dataset.artIn = "";
      observer.disconnect();
    }, { rootMargin: "0px 0px 68px", threshold: 0.1 });
    observer.observe(art);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="ft-art" data-testid="footer-art">
      <div className="ft-art-canvas ft-art-light">
        <Picture image={storefront} sizes="(max-width: 699px) 128vw, 100vw" />
        <span className="mark mark-wordmark ft-art-sign" aria-hidden="true" />
      </div>
    </div>
  );
}
