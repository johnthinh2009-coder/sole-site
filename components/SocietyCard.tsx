"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { STAMPS_FOR_REWARD, alignStampLog, canRedeem, memberNumber, stampDate, stampTilt, stampsRemaining } from "@/lib/society";
import { site, societyRules } from "@/lib/content";
import { societyActions, stampFallback, useAccount, useSocietyCard, useStampLog } from "@/lib/store";
import { WaxSeal } from "@/components/WaxSeal";
import { useTilt } from "@/lib/useTilt";

const noSubscription = () => () => {};
const reducedMotion = {
  subscribe: (listener: () => void) => {
    const list = window.matchMedia("(prefers-reduced-motion: reduce)");
    list.addEventListener("change", listener);
    return () => list.removeEventListener("change", listener);
  },
  get: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
};
const todayIso = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

/**
 * The ŚOLE Society card, drawn in code: burgundy with a gold double rule, the
 * member's name in Cormorant, and eight ivory spots in two rows. One visit
 * presses one burgundy wax Ś seal (a squash and a slight turn); the eighth turns
 * the card over into the reward ticket, and redeeming it starts a fresh card.
 * The card tilts towards the pointer (6° at most) and a gold foil sheen runs
 * across its lettering only. The rules are lib/society's; everything is saved
 * in this browser only.
 */
export function SocietyCard() {
  const card = useSocietyCard();
  const log = useStampLog();
  const account = useAccount();
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const reduced = useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, () => false);
  const [just, setJust] = useState(0);
  const [busy, setBusy] = useState(false);
  const [enjoy, setEnjoy] = useState(false);
  const busyRef = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  useTilt(stageRef, 6);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const ready = canRedeem(card, STAMPS_FOR_REWARD);
  const remaining = stampsRemaining(card, STAMPS_FOR_REWARD);
  const entries = alignStampLog(log, card.stamps, stampFallback);
  // the eighth seal is seen landing before the card turns over
  const turned = ready && just === 0;
  const holder = account?.name ?? "";
  const joined = hydrated ? todayIso() : "";

  /** One visit = one stamp. A second click while the seal is landing does nothing. */
  const addVisit = () => {
    if (busyRef.current || ready) return;
    busyRef.current = true;
    setBusy(true);
    setEnjoy(false);
    const n = card.stamps + 1;
    societyActions.stamp(stampFallback(n - 1).item);
    setJust(n);
    later(
      () => {
        busyRef.current = false;
        setBusy(false);
        setJust(0);
      },
      reduced ? 0 : 900,
    );
  };

  const redeemTicket = () => {
    if (!ready || busyRef.current) return;
    societyActions.redeem();
    setEnjoy(true);
  };

  const demo = (action: () => void) => {
    if (busyRef.current) return;
    action();
    setEnjoy(false);
    setJust(0);
  };

  return (
    <div className="soc" data-testid="society-card">
      <p className="soc-status" aria-live="polite" data-testid="society-status">
        {ready ? "Your coffee is on us." : remaining === 1 ? "1 stamp to go." : `${remaining} stamps to go.`}
      </p>

      <div ref={stageRef} className="soc-stage" data-turned={turned || undefined}>
        <div className="soc-flip">
          {/* the card */}
          <div className="soc-face soc-front plaster" inert={turned} aria-label={`${card.stamps} of ${STAMPS_FOR_REWARD} stamps collected`} role="group" data-testid="stamps" data-stamps={card.stamps}>
            <div className="soc-head">
              <span className="mark mark-wordmark soc-mark foil" aria-hidden="true" />
              <p className="caps soc-kicker">The Society</p>
            </div>
            <ol className="soc-spots">
              {Array.from({ length: STAMPS_FOR_REWARD }, (_, i) => {
                const n = i + 1;
                const entry = entries[i];
                return (
                  <li key={n} className="soc-spot" data-slot={n} data-filled={Boolean(entry)} data-reward={n === STAMPS_FOR_REWARD || undefined}>
                    <span className="soc-spot-empty" aria-hidden="true">
                      {n === STAMPS_FOR_REWARD ? "On us" : n}
                    </span>
                    {entry && (
                      <span role="img" aria-label={`Stamp ${n}: ${entry.item}, ${stampDate(entry.date)}`} className="soc-spot-seal">
                        <WaxSeal tilt={stampTilt(i, card.redeemed)} pressing={n === just} sizes="(max-width: 519px) 64px, 96px" className="stamp-seal" testId={`stamp-${n}`} />
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
            <dl className="soc-meta">
              <div>
                <dt>Member</dt>
                <dd className="soc-holder foil-text" data-testid="society-holder">
                  {holder || "Your name"}
                </dd>
              </div>
              <div>
                <dt>No.</dt>
                <dd data-testid="society-number">{joined ? memberNumber(holder, joined) : "SO-0000-0000"}</dd>
              </div>
            </dl>
          </div>

          {/* the back: the reward ticket */}
          <div className="soc-face soc-back paper" inert={!turned} data-testid={turned ? "ticket" : undefined}>
            <div className="soc-ticket dr">
              <p className="caps caps--gold">The ŚOLE Society · Reward</p>
              <p className="soc-ticket-title">A coffee on us.</p>
              <span className="diamond-rule" aria-hidden="true">
                <i />
              </span>
              <p className="soc-ticket-line">Eight stamps, well earned. Show this at the counter.</p>
              <button type="button" className="btn btn-primary" onClick={redeemTicket} data-testid="redeem">
                Redeem
              </button>
            </div>
          </div>
        </div>
      </div>

      {enjoy && card.stamps === 0 && (
        <p className="soc-enjoy" role="status" data-testid="redeem-message">
          Enjoy. A fresh card is ready.
        </p>
      )}

      {/* demo tools */}
      <div className="soc-tools">
        <button type="button" className="btn btn-primary" onClick={addVisit} disabled={ready || busy} data-testid="add-stamp">
          Add a visit
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => demo(societyActions.undo)} disabled={card.stamps === 0 || busy} data-testid="undo-stamp">
          Undo
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => demo(societyActions.reset)} disabled={busy} data-testid="reset-card">
          Reset
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => demo(() => societyActions.load(7))} disabled={busy} data-testid="load-seven">
          Load 7/8
        </button>
      </div>
      <p className="note soc-tools-note">
        Demo tools: stamps are saved in this browser only. <span data-testid="redeemed-count">Coffees redeemed: {card.redeemed}</span>. {site.society.sub.split(". ")[0]}; {societyRules.stampsForReward} stamps, a {societyRules.reward}.
      </p>
    </div>
  );
}
