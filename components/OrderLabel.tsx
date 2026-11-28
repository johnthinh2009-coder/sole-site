"use client";

import { useState } from "react";

/** how long the marker takes per letter */
export const GLYPH_MS = 90;

/**
 * Words written in barista marker, letter by letter: each new letter is revealed left to right
 * (a clip, ~90ms) one after the other, with the marker tip riding along the last one. Letters
 * already written stay put; only what changed is written again.
 */
export function Handwriting({ text, className = "", testId }: { text: string; className?: string; testId?: string }) {
  // where this round of writing starts: the part both versions share is already on the label
  const [seen, setSeen] = useState({ text, from: text.length });
  if (seen.text !== text) {
    let same = 0;
    while (same < text.length && same < seen.text.length && text[same] === seen.text[same]) same++;
    setSeen({ text, from: same });
  }
  const glyphs = [...text];
  return (
    <span className={`hand ${className}`.trim()} data-testid={testId} aria-hidden="true">
      {glyphs.map((glyph, i) => (
        <span key={`${i}-${glyph}`} className="hand-g" style={{ ["--w" as string]: `${Math.max(0, i - seen.from) * GLYPH_MS}ms` }}>
          {glyph}
        </span>
      ))}
    </span>
  );
}

export type LabelRow = { field: string; text: string; testId?: string };
export type LabelState = "rest" | "error" | "success";

/**
 * The white order label stuck a little askew on a cup (or a glass, or a box): tiny printed fields
 * with what has been asked for written on them in marker. Optionally a printed tick box (☐ EXTRA
 * SHOT) that gets a hand-drawn ✓. On success the first line is underlined and a small heart is
 * doodled beside it; on a mistake it is scribbled out. The label follows the cup's curve: it is
 * squeezed slightly towards its edges and the cylinder's shading lies over it.
 */
export function OrderLabel({
  rows,
  check,
  state = "rest",
  attempt = 0,
  className = "",
}: {
  rows: LabelRow[];
  check?: { label: string; on: boolean };
  state?: LabelState;
  /** a new number scribbles again */
  attempt?: number;
  className?: string;
}) {
  return (
    <span className={`olabel ${className}`.trim()} data-state={state} data-testid="order-label">
      <span className="olabel-paper">
        {rows.map((row, i) => (
          <span key={row.field} className="olabel-row">
            <span className="olabel-field">{row.field}</span>
            <span className="olabel-line">
              <Handwriting text={row.text} testId={row.testId} />
              {i === 0 && state === "success" && (
                <svg className="olabel-doodle" viewBox="0 0 160 40" aria-hidden="true" data-testid="label-heart">
                  <path className="olabel-under" d="M4 34 C 40 30, 90 31, 120 33" pathLength={1} />
                  <path className="olabel-heart" d="M140 30 C 128 20, 130 8, 139 13 C 142 15, 143 18, 143 18 C 144 12, 152 8, 154 16 C 156 22, 148 28, 140 30 Z" pathLength={1} />
                </svg>
              )}
              {i === 0 && state === "error" && (
                <svg key={attempt} className="olabel-scribble" viewBox="0 0 160 40" preserveAspectRatio="none" aria-hidden="true" data-testid="cup-scribble">
                  <path d="M2 26 L18 10 L30 30 L46 8 L58 32 L74 9 L86 31 L102 8 L114 30 L130 10 L142 28 L156 12" pathLength={1} />
                </svg>
              )}
            </span>
          </span>
        ))}
        {check && (
          <span className="olabel-check">
            <span className="olabel-box" data-on={check.on || undefined} data-testid="label-check">
              {check.on && (
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M3 11 L8 16 L18 2" pathLength={1} />
                </svg>
              )}
            </span>
            <span className="olabel-field">{check.label}</span>
          </span>
        )}
      </span>
    </span>
  );
}
