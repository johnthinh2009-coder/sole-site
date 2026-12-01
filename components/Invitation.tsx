"use client";

import { useEffect, useId, useRef } from "react";
import type { Tier } from "@/lib/society";
import { Spotlight } from "@/components/graphic/Spotlight";
import { Handwriting } from "@/components/Handwriting";

/**
 * The seal's monogram, from the email's local part only: split on . _ - digits and spaces; two
 * parts or more, the first letter of the first two ("luong.nguyen46@…" → "LN"); one word, its
 * first two letters ("johnthinh@…" → "JO"). Nothing else of the email is ever shown. Empty: "".
 */
export function monogram(email: string): string {
  const local = email.split("@")[0] ?? "";
  const parts = local.split(/[._\-\s\d]+/).filter(Boolean);
  if (!parts.length) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/** the name on the letter: only the part of the email before the @, 24 characters at most */
export function letterName(email: string): string {
  const local = (email.split("@")[0] ?? "").trim();
  return local.length > 24 ? `${local.slice(0, 23)}…` : local;
}

/** "Welcome back, Luong": the first part of the local part, capitalised, 14 letters at most */
export function welcomeName(email: string): string {
  const first = (email.split("@")[0] ?? "").split(/[._\-\s\d]+/).filter(Boolean)[0] ?? "";
  const name = first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
  return name.length > 14 ? `${name.slice(0, 13)}…` : name;
}

/** the wax's drippy edge: a circle with a slow wobble and three drips, the same every time */
const WAX = (() => {
  const pts: string[] = [];
  const n = 72;
  for (let k = 0; k <= n; k++) {
    const t = (k / n) * Math.PI * 2;
    const drip = Math.max(0, Math.cos(t - 1.9)) ** 18 * 9 + Math.max(0, Math.cos(t - 2.6)) ** 22 * 6 + Math.max(0, Math.cos(t - 0.9)) ** 26 * 5;
    const r = 70 + 2.4 * Math.sin(t * 5) + 1.6 * Math.sin(t * 9 + 1) + drip;
    pts.push(`${(80 + r * Math.cos(t)).toFixed(1)} ${(80 + r * Math.sin(t)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
})();

export type InviteState = "rest" | "warm" | "error" | "open";

/**
 * Sign in / Create account, as a wax-sealed invitation to the Society: a large envelope of heavy
 * cream paper (a faint fibre in it) under the spotlight, the back flap closed, a letterpress line
 * along the front ("The ŚOLE Society · St Clair", or "You're invited" for a new account). At the
 * flap's point a big burgundy wax seal, drippy at the edge, a ring pressed into it and a gloss on
 * top, carries only two initials from the email (or "+" for a new invitation, or the Ś), pressed
 * into the wax. With the password field in focus the seal warms. A mistake: the envelope shakes.
 * Success: the seal cracks and falls away, the flap opens and the member card slides up out of
 * the envelope in the tier's colours with "Welcome back, {name}".
 */
export function Invitation({
  initials,
  state,
  attempt,
  signup,
  tier,
  name,
  tierName,
  letter = false,
  lines = [],
}: {
  initials: string;
  state: InviteState;
  /** a new number shakes again */
  attempt: number;
  signup: boolean;
  tier: Tier;
  name: string;
  tierName: string;
  /** the letter is out of the envelope (from the first focus of the form) */
  letter?: boolean;
  /** what is written on it, line by line, as it is typed */
  lines?: string[];
}) {
  const id = useId().replace(/:/g, "");
  // a mistake: the envelope (and the letter with it) shakes once; it stays mounted, so the letter stays out
  const env = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state !== "error" || !attempt || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    env.current?.animate(
      [{ transform: "none" }, { transform: "translate3d(-6px,0,0)" }, { transform: "translate3d(6px,0,0)" }, { transform: "translate3d(-4px,0,0)" }, { transform: "translate3d(2px,0,0)" }, { transform: "none" }],
      { duration: 320, easing: "ease-in-out" },
    );
  }, [state, attempt]);
  const mark = initials || (signup ? "+" : "Ś");
  // the seal (only the first copy carries the test id; the split halves are copies of it)
  const sealOf = (main: boolean, piece: string) => {
    const waxId = `${id}-${piece}`;
    return (
    <svg className="inv-seal-svg" viewBox="0 0 160 160" aria-hidden="true">
      <defs>
        <radialGradient id={`${waxId}-wax`} cx="37%" cy="33%" r="72%">
          <stop offset="0" stopColor="#9f3b50" />
          <stop offset=".54" stopColor="#732338" />
          <stop offset=".81" stopColor="#541826" />
          <stop offset=".96" stopColor="#42141f" />
          <stop offset="1" stopColor="#6e2e40" />
        </radialGradient>
        <radialGradient id={`${waxId}-gloss`} cx="28%" cy="22%" r="62%">
          <stop offset="0" stopColor="#ffd8be" stopOpacity=".18" />
          <stop offset=".5" stopColor="#ffc4ae" stopOpacity=".05" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <filter id={`${waxId}-press`} x="-20%" y="-20%" width="140%" height="140%">
          <feOffset in="SourceAlpha" dx="1.4" dy="1.6" result="down" />
          <feFlood floodColor="#14020a" floodOpacity="0.9" />
          <feComposite in2="down" operator="in" result="shade" />
          <feOffset in="SourceAlpha" dx="-1" dy="-1.1" result="up" />
          <feFlood floodColor="#ffc9d2" floodOpacity="0.62" />
          <feComposite in2="up" operator="in" result="light" />
          <feMerge>
            <feMergeNode in="shade" />
            <feMergeNode in="light" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d={WAX} fill={`url(#${waxId}-wax)`} stroke="#49202a" strokeWidth=".9" />
      <circle cx="80" cy="81" r="53" fill="none" stroke="#3e0a14" strokeWidth="2.7" opacity=".68" />
      <circle cx="80" cy="79" r="50" fill="none" stroke="#e59691" strokeWidth="1.3" opacity=".48" />
      <circle cx="80" cy="80" r="45.5" fill="none" stroke="#642434" strokeWidth="1.2" />
      <text key={mark} className="inv-mono" x="80" y="80" dy="0.35em" textAnchor="middle" fill="#541927" filter={`url(#${waxId}-press)`} data-testid={main ? "seal-initials" : undefined}>
        {mark}
      </text>
      <path d={WAX} fill={`url(#${waxId}-gloss)`} />
    </svg>
    );
  };
  const seal = sealOf(true, "whole");
  return (
    <div className="inv" data-state={state} data-signup={signup || undefined} data-letter={letter || undefined} data-testid="invitation">
      <Spotlight as="span" variant="object" className="inv-light" />
      <div ref={env} className="inv-env" data-testid="envelope">
        {/* the inside of the envelope, and the card waiting in it */}
        <span className="inv-inside" aria-hidden="true" />
        {/* the letter: out of the envelope while the form is filled in, the words written on it as they are typed */}
        <div className="inv-letter" aria-hidden="true" data-testid="letter" data-no-tr="">
          <div className="inv-letterhead">
            <span className="mark mark-wordmark" />
            <span>The ŚOLE Society</span>
          </div>
          <div className="inv-ink" style={{ ["--len" as string]: Math.max(12, ...lines.map((l) => l.length)) }}>
            {lines.map((line, i) => (
              <p key={i} className="inv-ink-line">
                <Handwriting text={line} testId={`letter-line-${i}`} />
              </p>
            ))}
          </div>
        </div>
        <div className="inv-card" data-tier={tier} data-testid="member-card" aria-hidden={state !== "open"}>
          <span className="inv-card-kicker">The ŚOLE Society · {tierName}</span>
          <span className="inv-card-name">
            {name ? `Welcome back, ${name}` : "Welcome"}
          </span>
        </div>
        {/* the back of the envelope: the side and bottom flaps (a pocket), then the top flap, closed */}
        <svg className="inv-pocket" viewBox="0 0 620 420" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}-pocket`} x2=".72" y2="1">
              <stop stopColor="#fcf4e5" />
              <stop offset=".68" stopColor="#eee0c9" />
              <stop offset="1" stopColor="#e4d2b6" />
            </linearGradient>
            <pattern id={`${id}-fibre`} width="180" height="180" patternUnits="userSpaceOnUse">
              <image href="/material/paper.png" width="180" height="180" />
            </pattern>
          </defs>
          <path d="M0 0L310 230L620 0V420H0Z" fill={`url(#${id}-pocket)`} />
          <path d="M0 0L310 230L620 0V420H0Z" fill={`url(#${id}-fibre)`} opacity=".23" style={{ mixBlendMode: "multiply" }} />
          <path d="M0 420L250 210M620 420L370 210" transform="translate(0 1.6)" stroke="#fff6e6" strokeOpacity=".8" strokeWidth="1.2" fill="none" />
          <path d="M0 420L250 210M620 420L370 210" stroke="rgb(120 90 60 / 0.18)" strokeWidth="1.5" fill="none" />
          <path d="M0 0L310 230L620 0" stroke="rgb(120 90 60 / 0.12)" strokeWidth="1" fill="none" />
        </svg>
        <p className="inv-press" data-testid="invite-line">
          {signup ? "You’re invited" : "The ŚOLE Society · St Clair"}
        </p>
        <svg className="inv-flap" viewBox="0 0 620 250" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0H620L318 242Q310 248 302 242Z" fill="#f6ebd7" />
          <path d="M0 0H620L318 242Q310 248 302 242Z" fill={`url(#${id}-fibre)`} opacity=".26" style={{ mixBlendMode: "multiply" }} />
          <path d="M0 0L302 242Q310 248 318 242L620 0" stroke="#e2caab" strokeWidth="2.4" fill="none" />
        </svg>
        {/* the seal, at the flap's point; on success it cracks in three and falls away */}
        <span className="inv-seal" data-testid="wax-seal">
          <span className="inv-warm" aria-hidden="true" />
          {state === "open" || letter ? (
            <>
              <span className="inv-piece inv-piece--a">{sealOf(true, "a")}</span>
              <span className="inv-piece inv-piece--b">{sealOf(false, "b")}</span>
              <span className="inv-piece inv-piece--c">{sealOf(false, "c")}</span>
            </>
          ) : (
            seal
          )}
        </span>
      </div>
    </div>
  );
}
