"use client";

import { useEffect, useRef, useState } from "react";
import { clipImages } from "@/lib/content";
import { LIMITS, useCarry } from "@/lib/bookCarry";
import { Picture } from "@/components/Picture";
import { Fluted } from "@/components/graphic/Kit";

const CUPS = [clipImages.cups.sand, clipImages.cups.burgundy, clipImages.cups.charcoal, clipImages.cups.terracotta];

/** Keeps a count on screen a moment longer when it drops, so the last item can slide out. */
function useLeaving(count: number) {
  const [shown, setShown] = useState(count);
  // growing shows at once; shrinking waits for the slide-out
  if (count > shown) setShown(count);
  useEffect(() => {
    if (count >= shown) return;
    const id = window.setTimeout(() => setShown(count), 300);
    return () => window.clearTimeout(id);
  }, [count, shown]);
  return Math.max(shown, count);
}

/**
 * The order line: on the right of /book, a counter with what you're asking for
 * lined up on it. Table: one cup per guest (sand, burgundy, charcoal, terracotta
 * in turn), each +1 slides a cup in with a little bounce and −1 slides it out.
 * Function: rows of spritz glasses that grow with the guests. Catering: a stack
 * of boxes that grows with the people, the croissant on top, and pick-up or
 * delivery under it. Everything keeps a gentle float; a request lifts it all.
 */
export function OrderLine() {
  const c = useCarry();
  const [lift, setLift] = useState(false);
  const first = useRef(c.lifted);
  useEffect(() => {
    if (c.lifted === first.current) return;
    setLift(true);
    const id = window.setTimeout(() => setLift(false), 1100);
    return () => window.clearTimeout(id);
  }, [c.lifted]);

  const tableCount = Math.max(LIMITS.table.min, Math.min(LIMITS.table.max, c.guests));
  const glasses = Math.max(LIMITS.function.min, Math.min(LIMITS.function.max, c.guests));
  const boxes = Math.max(1, Math.min(12, Math.ceil(Math.max(LIMITS.catering.min, c.guests) / 10)));
  const count = c.kind === "table" ? tableCount : c.kind === "function" ? glasses : boxes;
  const shown = useLeaving(count);

  return (
    <aside className="ol" data-kind={c.kind} data-lift={lift || undefined} aria-label="Your order line" data-testid="order-line" data-count={count}>
      <div className="ol-stage">
        {c.kind === "table" && (
          <div className="ol-cups">
            {Array.from({ length: shown }, (_, i) => (
              <span key={i} className="ol-item ol-cup" data-leaving={i >= count || undefined} style={{ ["--i" as string]: i }} data-testid="ol-cup">
                <Picture image={CUPS[i % CUPS.length]} sizes="90px" alt="" />
              </span>
            ))}
          </div>
        )}
        {c.kind === "function" && (
          <div className="ol-glasses">
            {Array.from({ length: shown }, (_, i) => (
              <span key={i} className="ol-item ol-glass" data-leaving={i >= count || undefined} style={{ ["--i" as string]: i }} data-testid="ol-glass">
                <Picture image={clipImages.stickers.spritz} sizes="36px" alt="" />
              </span>
            ))}
          </div>
        )}
        {c.kind === "catering" && (
          <div className="ol-boxes">
            <span className="ol-item ol-croissant" style={{ ["--i" as string]: 0 }}>
              <Picture image={clipImages.stickers.croissant} sizes="110px" alt="" />
            </span>
            <div className="ol-stack">
              {Array.from({ length: shown }, (_, i) => (
                <span key={i} className="ol-item ol-box" data-leaving={i >= count || undefined} style={{ ["--i" as string]: i }} data-testid="ol-box">
                  <span className="ol-box-band">ŚOLE</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      <Fluted className="ol-counter" />
      <p className="ol-caption" aria-live="polite">
        {c.kind === "table" && `A table for ${tableCount}`}
        {c.kind === "function" && `${glasses} guests${c.occasion ? ` · ${c.occasion}` : ""}`}
        {c.kind === "catering" && `${boxes} ${boxes === 1 ? "box" : "boxes"} · ${c.method === "delivery" ? "Delivered to you" : "Pick-up at the counter"}`}
      </p>
    </aside>
  );
}
