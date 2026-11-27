"use client";

import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "@/components/Reservation";
import { useTilt } from "@/lib/useTilt";

export type BookType = "table" | "function" | "catering";
const TYPES: Array<[BookType, string]> = [
  ["table", "Table"],
  ["function", "Function"],
  ["catering", "Catering"],
];

// the tab lives in the URL (?type=table|function|catering) so it can be linked to
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
};
const read = (): BookType => {
  const type = new URLSearchParams(window.location.search).get("type");
  return type === "function" || type === "catering" ? type : "table";
};

const HALF = 250;

/**
 * The reservation card: a large ivory poster card on the burgundy wall, with
 * Table · Function · Catering as three small-caps labels at its top. Choosing
 * another one turns the card over (a 3D turn about its upright axis, 500ms)
 * to that card's lines.
 */
export function BookTabs({ table, fn, catering }: { table: ReactNode; fn: ReactNode; catering: ReactNode }) {
  const type = useSyncExternalStore(subscribe, read, () => "table" as BookType);
  const reduced = useReducedMotion();
  const [turn, setTurn] = useState<"out" | "in" | null>(null);
  const timers = useRef<number[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);
  useTilt(cardRef, 3);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const show = (next: BookType) => {
    window.history.replaceState(null, "", next === "table" ? "/book/" : `/book/?type=${next}`);
    listeners.forEach((l) => l());
  };
  const choose = (next: BookType) => {
    if (next === type || turn) return;
    if (reduced) return show(next);
    // first half: the card turns edge-on; then the other face comes round
    setTurn("out");
    timers.current.push(
      window.setTimeout(() => {
        show(next);
        setTurn("in");
        timers.current.push(window.setTimeout(() => setTurn(null), HALF));
      }, HALF),
    );
  };

  return (
    <div className="rv-stage">
      <div ref={cardRef} className="rv-card" data-turn={turn ?? undefined} data-type={type} data-testid="book-card">
        <div className="rv-tabs" role="tablist" aria-label="What would you like to book?" data-testid="book-tabs">
          {TYPES.map(([key, label]) => (
            <button key={key} type="button" role="tab" id={`book-tab-${key}`} aria-selected={type === key} aria-controls="book-panel" onClick={() => choose(key)} data-testid={`book-tab-${key}`}>
              {label}
            </button>
          ))}
        </div>
        <div id="book-panel" role="tabpanel" aria-labelledby={`book-tab-${type}`} data-type={type} data-testid="book-panel" className="rv-face">
          {type === "table" ? table : type === "function" ? fn : catering}
        </div>
      </div>
    </div>
  );
}
