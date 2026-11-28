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
