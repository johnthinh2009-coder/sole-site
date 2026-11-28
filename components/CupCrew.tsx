"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { type CrewPose, type CrewWho, crew, crewSign, site } from "@/lib/content";
import { type BookKind, useCarry } from "@/lib/bookCarry";
import { firstName } from "@/lib/auth";
import { Picture } from "@/components/Picture";
import { Spotlight } from "@/components/graphic/Spotlight";
import { Handwriting } from "@/components/Handwriting";
import { seeYou } from "@/components/BookStepper";
import { useReducedMotion } from "@/components/Reservation";

const COLOURS: CrewWho[] = ["burgundy", "sand", "charcoal", "terracotta"];
/** a walk in or out (the CSS matches); a box dropping onto the stack */
const WALK_MS = 450;
const DROP_MS = 220;
const JUMP_MS = 1100;

/** who the nth guest is: the four cup colours in turn; at a function every third is a spritz; catering, a pastry box */
function whoFor(kind: BookKind, i: number): CrewWho {
  if (kind === "catering") return "box";
  if (kind === "function" && i % 3 === 2) return "spritz";
  return COLOURS[i % 4];
}

/**
 * The stage, in units of its own width (u). A sprite is 720 × 940; its feet are on its bottom
 * edge. Each guest has a fixed slot: x (the centre), y (where the feet stand, up from the
 * stage's bottom), s (the scale: the back rows are smaller), row (0 front).
 */
type Slot = { x: number; y: number; s: number; row: 0 | 1 | 2; legs?: boolean; clip?: boolean };
type Stage = { aspect: number; fw: number; cap: number; slots: (n: number) => Slot[] };

const row = (xs: number[], y: number, s: number, r: 0 | 1 | 2): Slot[] => xs.map((x) => ({ x, y, s, row: r }));

/** Table, 1–8: a round café table in the middle; the front row either side of it, then the back row behind */
const TABLE: Stage = {
  aspect: 1.45,
  fw: 0.14,
  cap: 8,
  // alternately left and right of the table, the front row first
  slots: () => [...row([0.26, 0.74, 0.09, 0.91], 0.07, 1, 0), ...row([0.4, 0.6, 0.22, 0.78], 0.2, 0.78, 1)],
};

/** Function, up to 18 on stage: a long party table, the cake on it; three rows, the back ones behind the table */
const FUNCTION: Stage = {
  aspect: 1.5,
  fw: 0.11,
  cap: 18,
  slots: () => [
    ...row([0.35, 0.65, 0.22, 0.78, 0.09, 0.91], 0.05, 1, 0),
    // the back rows stand behind the table, within its length
    ...row([0.3, 0.7, 0.42, 0.58, 0.18, 0.82], 0.165, 0.78, 1),
    ...row([0.34, 0.66, 0.26, 0.74, 0.46, 0.54], 0.245, 0.64, 2),
  ],
};

/**
 * Catering, up to 12: a stack of pastry boxes, rows of 5, 4, 2, 1, each row half a box in, each box
 * resting on the ones below. Only the boxes on top show their legs (standing on the row below);
 * the rest are cut to the box itself, arms and legs tucked away.
 */
const BOX = { fw: 0.17, bodyW: 0.6, bodyH: 0.346, below: (940 - 746) / 940, centre: (333 - 360) / 720 };
const STACK_ROWS = [5, 4, 2, 1];
const CATERING: Stage = {
  aspect: 1.4,
  fw: BOX.fw,
  cap: 12,
  slots: (n) => {
    const out: Slot[] = [];
    const fh = BOX.fw * (940 / 720);
    const w = BOX.fw * BOX.bodyW * 1.04;
    const h = fh * BOX.bodyH * 0.97;
    // the highest row with a box in it
    let topRow = 0;
    for (let r = 0, left = n; r < STACK_ROWS.length && left > 0; left -= STACK_ROWS[r], r++) topRow = r;
    STACK_ROWS.forEach((count, r) => {
      for (let k = 0; k < count; k++) {
        const level = 0.06 + r * h;
        const top = r === topRow;
        const x = 0.5 + (k - (count - 1) / 2) * w - BOX.centre * BOX.fw;
        // a box on top stands on the row below; the others sit as boxes, their legs tucked under
        out.push({ x, y: top ? level : level - fh * BOX.below, s: 1, row: 0, legs: top, clip: !top });
      }
    });
    return out;
  },
};

const STAGES: Record<BookKind, Stage> = { table: TABLE, function: FUNCTION, catering: CATERING };

type Phase = "in" | "stand" | "out";
type Member = { i: number; who: CrewWho; phase: Phase };

const smallScreen = {
  subscribe: (listener: () => void) => {
    const list = window.matchMedia("(max-width: 899px)");
    list.addEventListener("change", listener);
    return () => list.removeEventListener("change", listener);
  },
  get: () => window.matchMedia("(max-width: 899px)").matches,
};

function Figure({ who, pose, walking }: { who: CrewWho; pose: CrewPose; walking: boolean }) {
  const sizes = "(max-width: 899px) 64px, 120px";
  if (walking) {
    return (
      <>
        <Picture image={crew(who, "walk-a")} sizes={sizes} alt="" className="crew-img crew-wa" />
        <Picture image={crew(who, "walk-b")} sizes={sizes} alt="" className="crew-img crew-wb" />
      </>
    );
  }
  return <Picture image={crew(who, pose)} sizes={sizes} alt="" className="crew-img" />;
}

/**
 * Book: the cup crew on a stage under the spotlight, beside the questions. Every guest has a
 * fixed place on the floor (no jitter, no squeezing): front row first, then the back rows, which
 * stand higher up the floor, smaller and a little darker, behind. Table: round a café table.
 * Function: round a long party table with the cake on it; past 18, "+N more". Catering: pastry
 * boxes stacked in a neat pyramid; past 12, "+N more". +1 brings exactly one in (a cup walks in
 * from its side to its place, a box drops onto the stack); −1 sends the last one off. Arms stay
 * down at rest; the first guest holds the sign with the name. On a request, everyone jumps.
 * Reduced motion: everything simply appears in its place.
 */
export function CupCrew() {
  const c = useCarry();
  const reduced = useReducedMotion();
  const small = useSyncExternalStore(smallScreen.subscribe, smallScreen.get, () => false);
  const stage = STAGES[c.kind];
  const max = small ? Math.min(6, stage.cap) : stage.cap;
  const total = Math.max(0, c.guests);
  const visible = Math.min(total, max);
  const slots = stage.slots(visible);

  // the crew on stage: who is arriving, standing, or leaving
  const [members, setMembers] = useState<Member[]>(() => Array.from({ length: visible }, (_, i) => ({ i, who: whoFor(c.kind, i), phase: "stand" as Phase })));
  const [seen, setSeen] = useState({ visible, kind: c.kind, max });
  if (seen.visible !== visible || seen.kind !== c.kind || seen.max !== max) {
    setSeen({ visible, kind: c.kind, max });
    if (seen.kind !== c.kind || seen.max !== max) {
      // another tab (or the phone layout): a fresh crew of the right sort, already in place
      setMembers(Array.from({ length: visible }, (_, i) => ({ i, who: whoFor(c.kind, i), phase: "stand" })));
    } else {
      setMembers((list) => {
        // each place keeps whoever is there, or one new guest arrives; anyone past the count leaves
        const on: Member[] = [];
        for (let i = 0; i < visible; i++) on.push(list.find((m) => m.i === i && m.phase !== "out") ?? { i, who: whoFor(c.kind, i), phase: reduced ? "stand" : "in" });
        const off = list.filter((m) => m.i >= visible).map((m) => ({ ...m, phase: "out" as Phase }));
        return [...on, ...off];
      });
    }
  }

  // arriving settles to standing; leaving goes
  useEffect(() => {
    if (!members.some((m) => m.phase !== "stand")) return;
    const id = window.setTimeout(
      () => setMembers((list) => list.filter((m) => m.phase !== "out").map((m) => (m.phase === "in" ? { ...m, phase: "stand" } : m))),
      c.kind === "catering" ? Math.max(DROP_MS, 300) : WALK_MS,
    );
    return () => window.clearTimeout(id);
  }, [members, c.kind]);

  // a request: everyone jumps once
  const [jump, setJump] = useState(false);
  const [wasDone, setWasDone] = useState(c.done);
  if (wasDone !== c.done) {
    setWasDone(c.done);
    if (c.done && !reduced) setJump(true);
  }
  useEffect(() => {
    if (!jump) return;
    const id = window.setTimeout(() => setJump(false), JUMP_MS);
    return () => window.clearTimeout(id);
  }, [jump]);

  const who = firstName(c.name.trim());
  const quoted = who ? site.book.quote.replace(/^Thanks\s*—\s*we/, `Thanks, ${who}. We`) : site.book.quote;
  const line = c.done ? (c.kind === "table" ? seeYou(c.date, c.name) : quoted) : c.kind === "catering" ? (c.method === "delivery" ? "Delivered to you" : "Pick-up at the counter") : "";
  const signed = c.answered >= 2 && who && c.kind !== "catering";
  const birthday = c.kind === "function" && c.occasion === "birthday";
  const A = stage.aspect;
  const place = (s: Slot) => ({
    left: `${s.x * 100}%`,
    bottom: `${s.y * A * 100}%`,
    width: `${stage.fw * s.s * 100}%`,
  });

  return (
    <aside className="bko" data-kind={c.kind} data-done={c.done || undefined} aria-label="Your party, gathered on the stage" data-testid="order-line">
      <Spotlight
        as="div"
        variant="object"
        className={`crew crew--${c.kind}`}
        style={{ aspectRatio: `${A}` }}
        data-testid="crew"
        data-reduced={reduced || undefined}
        data-jump={jump || undefined}
      >
        <span className="crew-floor" aria-hidden="true" />
        {c.kind === "table" && (
          <svg className="crew-table" viewBox="0 0 200 120" aria-hidden="true" style={{ left: "50%", bottom: `${0.135 * A * 100}%`, width: "34%" }}>
            <ellipse className="crew-table-shadow" cx="100" cy="114" rx="62" ry="6" />
            <path className="crew-table-leg" d="M96 34h8l3 74H93z" />
            <ellipse className="crew-table-foot" cx="100" cy="108" rx="28" ry="5" />
            <ellipse className="crew-table-top" cx="100" cy="30" rx="86" ry="14" />
            <ellipse className="crew-table-rim" cx="100" cy="27" rx="86" ry="12" />
          </svg>
        )}
        {c.kind === "function" && (
          <svg className="crew-long" viewBox="0 0 680 112" aria-hidden="true" style={{ left: "50%", bottom: `${0.085 * A * 100}%`, width: "68%" }} data-testid="party-table">
            <ellipse className="crew-table-shadow" cx="340" cy="108" rx="330" ry="5" />
            <path className="crew-cloth-top" d="M20 4H660L676 18H4Z" />
            <path className="crew-cloth" d="M4 18H676V100Q676 106 670 106H10Q4 106 4 100Z" />
            <path className="crew-cloth-fold" d="M116 20V104M228 20V104M340 20V104M452 20V104M564 20V104" />
          </svg>
        )}
        {birthday && (
          // the cake stands on the tabletop, in the middle
          <span className="crew-m crew-cake" data-phase="stand" data-row="1" style={{ left: "50%", bottom: `${0.184 * A * 100}%`, width: `${stage.fw * 0.95 * 100}%` }} data-testid="crew-cake">
            <span className="crew-fig">
              <Figure who="cake" pose="stand" walking={false} />
            </span>
          </span>
        )}
        {members.map((m) => {
          const slot = slots[m.i] ?? stage.slots(stage.cap)[m.i];
          if (!slot) return null;
          const pose: CrewPose = m.phase === "out" ? "wave" : jump ? "jump" : "stand";
          const walking = !reduced && m.phase === "in" && c.kind !== "catering";
          return (
            <span
              key={`${m.i}-${m.phase === "out" ? "out" : "on"}`}
              className="crew-m"
              data-phase={m.phase}
              data-side={slot.x < 0.5 ? "l" : "r"}
              data-row={slot.row}
              data-clip={slot.clip || undefined}
              style={place(slot)}
              data-testid={m.phase === "out" ? "crew-leaving" : "crew-member"}
              data-who={m.who}
            >
              <span className="crew-fig" style={{ ["--d" as string]: `${-((m.i * 0.73) % 2.6).toFixed(2)}s` }}>
                <Figure who={m.who} pose={pose} walking={walking} />
              </span>
              {m.i === 0 && signed && m.phase !== "out" && (
                <span className="crew-sign" data-testid="crew-sign">
                  <Picture image={crewSign} sizes="(max-width: 899px) 48px, 84px" alt="" eager />
                  <Handwriting text={who} className="crew-sign-name" testId="crew-sign-name" />
                </span>
              )}
            </span>
          );
        })}
      </Spotlight>
      {total > visible && (
        <p className="crew-more" data-testid="crew-more">
          +{total - visible} more
        </p>
      )}
      <p className="bko-line" aria-live="polite" data-testid="see-you">
        {line}
      </p>
    </aside>
  );
}
