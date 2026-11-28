"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { type CrewPose, type CrewWho, crew, crewSign, site } from "@/lib/content";
import { type BookKind, useCarry } from "@/lib/bookCarry";
import { firstName } from "@/lib/auth";
import { Picture } from "@/components/Picture";
import { Spotlight } from "@/components/graphic/Spotlight";
import { Handwriting } from "@/components/OrderLabel";
import { seeYou } from "@/components/BookStepper";
import { useReducedMotion } from "@/components/Reservation";

const COLOURS: CrewWho[] = ["burgundy", "sand", "charcoal", "terracotta"];
/** how long a walk in or out takes (the CSS matches) */
const WALK_MS = 900;
const JUMP_MS = 1100;

/** who the nth guest is: the four cup colours in turn; at a function every third is a spritz; catering, a pastry box */
function whoFor(kind: BookKind, i: number): CrewWho {
  if (kind === "catering") return "box";
  if (kind === "function" && i % 3 === 2) return "spritz";
  return COLOURS[i % 4];
}

/**
 * Places round the café table, filled in this order: the front pair either side of the table,
 * then the middle row (a little smaller, a little higher), then the back row; x in % of the stage.
 */
const SLOTS: Array<{ x: number; row: 0 | 1 | 2 }> = [
  { x: 23, row: 0 },
  { x: 77, row: 0 },
  { x: 36, row: 1 },
  { x: 64, row: 1 },
  { x: 43, row: 2 },
  { x: 57, row: 2 },
  { x: 14, row: 0 },
  { x: 86, row: 0 },
  { x: 25, row: 1 },
  { x: 75, row: 1 },
  { x: 31, row: 2 },
  { x: 69, row: 2 },
];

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
  const sizes = "(max-width: 899px) 64px, 116px";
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
 * Book: the cup crew under the spotlight, in place of the single object. Each guest is a sticker
 * mascot: +1 and the next one walks in from the side (two walk frames swapping every 140ms, a 2px
 * bob) and settles with a small squash; −1 and the last one waves and walks off. They gather round
 * a small café table in up to three rows (the back ones smaller); past twelve (six on a phone) a
 * "+N" tag. At rest they bob gently, each on its own beat, and every few seconds two neighbours
 * clink their espressos (more often at a function, where spritzes join in; a birthday brings the
 * cake). For catering the guests are pastry boxes, marching in a line towards the door. The first
 * one holds a little sign with the name written on it in marker. On a request, everyone jumps.
 * Reduced motion: everyone simply stands.
 */
export function CupCrew() {
  const c = useCarry();
  const reduced = useReducedMotion();
  const small = useSyncExternalStore(smallScreen.subscribe, smallScreen.get, () => false);
  const max = small ? 6 : 12;
  const total = Math.max(0, c.guests);
  const visible = Math.min(total, max);

  // the crew on stage: who is walking in, standing, or walking off
  const [members, setMembers] = useState<Member[]>(() => Array.from({ length: visible }, (_, i) => ({ i, who: whoFor(c.kind, i), phase: "stand" as Phase })));
  const [seen, setSeen] = useState({ visible, kind: c.kind, max });
  if (seen.visible !== visible || seen.kind !== c.kind || seen.max !== max) {
    setSeen({ visible, kind: c.kind, max });
    if (seen.kind !== c.kind || seen.max !== max) {
      // another tab (or the phone layout): a fresh crew of the right sort, already there
      setMembers(Array.from({ length: visible }, (_, i) => ({ i, who: whoFor(c.kind, i), phase: "stand" })));
    } else {
      setMembers((list) => {
        // the places 0…visible−1 keep whoever is there, or someone new walks in; anyone past them walks off
        const on: Member[] = [];
        for (let i = 0; i < visible; i++) on.push(list.find((m) => m.i === i && m.phase !== "out") ?? { i, who: whoFor(c.kind, i), phase: reduced ? "stand" : "in" });
        const off = list.filter((m) => m.i >= visible).map((m) => ({ ...m, phase: "out" as Phase }));
        return [...on, ...off];
      });
    }
  }

  // walking in settles to standing; walking off leaves
  useEffect(() => {
    if (!members.some((m) => m.phase !== "stand")) return;
    const id = window.setTimeout(() => {
      setMembers((list) => list.filter((m) => m.phase !== "out").map((m) => (m.phase === "in" ? { ...m, phase: "stand" } : m)));
    }, WALK_MS);
    return () => window.clearTimeout(id);
  }, [members]);

  // two neighbours clink now and then (more often at a function)
  const [cheers, setCheers] = useState<[number, number] | null>(null);
  useEffect(() => {
    if (reduced || c.kind === "catering" || visible < 2) return;
    let turn = 0;
    const every = c.kind === "function" ? 3000 : 6000;
    const id = window.setInterval(() => {
      turn = (turn + 1) % Math.max(1, visible - 1);
      setCheers([turn, turn + 1]);
      window.setTimeout(() => setCheers(null), 1400);
    }, every);
    return () => window.clearInterval(id);
  }, [reduced, c.kind, visible]);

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
  const marching = c.kind === "catering";

  return (
    <aside className="bko" data-kind={c.kind} data-done={c.done || undefined} aria-label="Your party, gathered round the table" data-testid="order-line">
      <Spotlight as="div" variant="object" className={`crew ${marching ? "crew--line" : ""}`.trim()} data-testid="crew" data-reduced={reduced || undefined} data-jump={jump || undefined}>
        {!marching && (
          <svg className="crew-table" viewBox="0 0 200 120" aria-hidden="true">
            <ellipse className="crew-table-shadow" cx="100" cy="114" rx="62" ry="6" />
            <path className="crew-table-leg" d="M96 34h8l3 74H93z" />
            <ellipse className="crew-table-foot" cx="100" cy="108" rx="28" ry="5" />
            <ellipse className="crew-table-top" cx="100" cy="30" rx="80" ry="14" />
            <ellipse className="crew-table-rim" cx="100" cy="27" rx="80" ry="12" />
          </svg>
        )}
        {marching && (
          <svg className="crew-door" viewBox="0 0 60 100" aria-hidden="true">
            <path d="M4 100V30a26 26 0 0 1 52 0v70" />
          </svg>
        )}
        {birthday && (
          <span className="crew-m crew-cake" data-phase="stand" data-row="1" style={{ ["--x" as string]: 50, ["--row" as string]: 1, ["--d" as string]: "-0.7s" }} data-testid="crew-cake">
            <span className="crew-fig">
              <Figure who="cake" pose={cheers ? "cheers" : "stand"} walking={false} />
            </span>
          </span>
        )}
        {members.map((m) => {
          const slot = SLOTS[m.i] ?? SLOTS[SLOTS.length - 1];
          const clinking = cheers && (cheers[0] === m.i || cheers[1] === m.i) && m.phase === "stand";
          const pose: CrewPose = m.phase === "out" ? "wave" : jump ? "jump" : clinking ? "cheers" : "stand";
          const walking = !reduced && (m.phase === "in" || (marching && m.phase !== "out"));
          return (
            <span
              key={`${m.i}-${m.phase === "out" ? "out" : "on"}`}
              className="crew-m"
              data-phase={m.phase}
              data-side={slot.x < 50 ? "l" : "r"}
              data-row={marching ? 0 : slot.row}
              style={{ ["--x" as string]: marching ? 8 + m.i * (68 / Math.max(1, max - 1)) : slot.x, ["--row" as string]: marching ? 0 : slot.row, ["--d" as string]: `${-((m.i * 0.73) % 2.6).toFixed(2)}s` }}
              data-testid={m.phase === "out" ? "crew-leaving" : "crew-member"}
              data-who={m.who}
            >
              <span className="crew-fig">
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
        {total > visible && (
          <span className="crew-more" data-testid="crew-more">
            +{total - visible}
          </span>
        )}
      </Spotlight>
      <p className="bko-line" aria-live="polite" data-testid="see-you">
        {line}
      </p>
    </aside>
  );
}
