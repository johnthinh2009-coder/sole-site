"use client";

import { type InputHTMLAttributes, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { IconClose, IconMinus, IconPlus } from "@/components/Icons";
import { WaxSeal } from "@/components/WaxSeal";

/*
 * The pieces of the reservation card (/book): lines written on an ivory card
 * in gold ink, the picker tray for days and times, and the sealed letter the
 * card folds into once a request is made.
 */

export const noSubscription = () => () => {};
const reducedMotion = {
  subscribe: (listener: () => void) => {
    const list = window.matchMedia("(prefers-reduced-motion: reduce)");
    list.addEventListener("change", listener);
    return () => list.removeEventListener("change", listener);
  },
  get: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
};
export const useReducedMotion = () => useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, () => false);

export function FieldError({ id, message, field }: { id: string; message?: string; field: string }) {
  if (!message) return null;
  return (
    <p id={id} className="rv-error" data-testid={`error-${field}`}>
      {message}
    </p>
  );
}

type InkProps = {
  id: string;
  field: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  wide?: boolean;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "value" | "onChange">;

/**
 * A line on the card. While you type, the words are pencil-grey; when you
 * leave the line they are written over in gold ink, left to right (~300ms).
 */
export function InkField({ id, field, label, hint, value, onChange, error, wide, placeholder, ...rest }: InkProps) {
  const [inked, setInked] = useState(0);
  const errorId = `${id}-error`;
  return (
    <div className={`rv-line ${wide ? "rv-line--wide" : ""}`.trim()} data-invalid={error ? true : undefined}>
      <label htmlFor={id} className="rv-label">
        {label}
        {hint && <span> {hint}</span>}
      </label>
      <span className="rv-write">
        <input
          id={id}
          data-field={field}
          value={value}
          placeholder={placeholder ?? " "}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => value.trim() && setInked((n) => n + 1)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...rest}
        />
        <span key={inked} className="rv-ink rv-ink--over" aria-hidden="true" data-reveal={inked > 0 || undefined}>
          {value}
        </span>
      </span>
      <FieldError id={errorId} message={error} field={field} />
    </div>
  );
}

/** A line that opens the day or time picker; what is chosen is written in ink. */
export function PickLine({
  id,
  field,
  label,
  value,
  empty,
  open,
  onToggle,
  error,
  testId,
}: {
  id: string;
  field: "date" | "time";
  label: string;
  value: string;
  empty: string;
  open: boolean;
  onToggle: () => void;
  error?: string;
  testId: string;
}) {
  const errorId = `${id}-error`;
  return (
    <div className="rv-line" data-invalid={error ? true : undefined}>
      <span className="rv-label" id={`${id}-label`}>
        {label}
      </span>
      <button
        type="button"
        className="rv-pick"
        data-field={field}
        data-empty={!value || undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-describedby={error ? errorId : undefined}
        onClick={onToggle}
        data-testid={testId}
      >
        <span id={`${id}-value`} key={value} className="rv-ink" data-reveal={value ? true : undefined}>
          {value || empty}
        </span>
      </button>
      <FieldError id={errorId} message={error} field={field} />
    </div>
  );
}

/** A count on the card: − 12 guests + */
export function StepLine({
  label,
  value,
  onStep,
  min,
  max,
  error,
  field,
  ids,
}: {
  label: string;
  value: string;
  onStep: (delta: number) => void;
  min: boolean;
  max: boolean;
  error?: string;
  field: string;
  ids: { minus: string; plus: string; value: string };
}) {
  return (
    <div className="rv-line" data-invalid={error ? true : undefined}>
      <span className="rv-label">{label}</span>
      <span className="rv-step" role="group" aria-label={label}>
        <button type="button" onClick={() => onStep(-1)} disabled={min} aria-label="One fewer" data-testid={ids.minus}>
          <IconMinus size={14} />
        </button>
        <output className="rv-ink" aria-live="polite" data-testid={ids.value}>
          {value}
        </output>
        <button type="button" onClick={() => onStep(1)} disabled={max} aria-label="One more" data-field={field} data-testid={ids.plus}>
          <IconPlus size={14} />
        </button>
      </span>
      {error && (
        <p className="rv-error" data-testid={`error-${field}`}>
          {error}
        </p>
      )}
    </div>
  );
}

/** A choice on the card, as a plain select written in ink. */
export function SelectLine({
  id,
  field,
  label,
  value,
  onChange,
  options,
  testId,
  wide,
}: {
  id: string;
  field: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<[string, string]>;
  testId: string;
  wide?: boolean;
}) {
  return (
    <div className={`rv-line ${wide ? "rv-line--wide" : ""}`.trim()}>
      <label htmlFor={id} className="rv-label">
        {label}
      </label>
      <span className="rv-select">
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)} data-field={field} data-testid={testId}>
          {options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </span>
    </div>
  );
}

/** The day or time chips, under the lines; a bottom sheet on phones. Escape closes it. */
export function PickerTray({ title, onClose, testId, children }: { title: string; onClose: () => void; testId: string; children: ReactNode }) {
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLElement>("button.bk-chip:not([disabled])")?.focus({ preventScroll: true });
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="bk-tray" role="dialog" aria-label={title} data-testid={testId}>
      <button type="button" className="bk-tray-scrim" onClick={onClose} aria-label="Close" tabIndex={-1} />
      <div ref={panelRef} className="bk-tray-panel">
        <div className="bk-tray-head">
          <p className="bk-tray-title">{title}</p>
          <button type="button" className="bk-tray-close" onClick={onClose} aria-label="Close">
            <IconClose size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** The heading at the top of each face of the card. */
export function CardHead({ label, title, sub }: { label: string; title: string; sub: string }) {
  return (
    <header className="rv-head">
      <p className="caps caps--gold">{label}</p>
      <h1 className="rv-title">{title}</h1>
      <p className="rv-sub">{sub}</p>
      <span className="diamond-rule" aria-hidden="true">
        <i />
      </span>
    </header>
  );
}

/**
 * Once a request is made, the card folds in half (two steps: up to edge-on,
 * then flat), a wax seal is pressed onto the fold, and the message appears on
 * the wall below it.
 */
export function SealedLetter({
  label,
  lines,
  flap,
  message,
  testId,
  children,
}: {
  label: string;
  /** what was asked for, written in ink on the top half */
  lines: string[];
  /** a line or two on the bottom half, which folds up over the top */
  flap: string[];
  message: string;
  testId: string;
  children: ReactNode;
}) {
  // only ever shown after a click, so the browser is there to ask
  const [phase, setPhase] = useState<"fold" | "seal" | "done">(() => (reducedMotion.get() ? "done" : "fold"));
  const ref = useRef<HTMLDivElement>(null);
  // the card is shorter now: bring the letter into view if it has gone above the screen
  useEffect(() => {
    const top = ref.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollTo({ top: Math.max(0, top + window.scrollY - 96), behavior: reducedMotion.get() ? "auto" : "smooth" });
  }, []);
  useEffect(() => {
    if (phase !== "fold") return;
    const seal = window.setTimeout(() => setPhase("seal"), 760);
    const done = window.setTimeout(() => setPhase("done"), 1250);
    return () => {
      window.clearTimeout(seal);
      window.clearTimeout(done);
    };
    // the timers are set once, when the letter first folds
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={ref} className="rv-sealed" data-phase={phase} role="status" data-testid={testId}>
      <div className="rv-letter" data-testid="letter">
        <div className="rv-letter-top">
          <p className="caps caps--gold">{label}</p>
          <span className="diamond-rule" aria-hidden="true">
            <i />
          </span>
          {lines.map((line) => (
            <p key={line} className="rv-ink rv-letter-line">
              {line}
            </p>
          ))}
        </div>
        <div className="rv-letter-flap" aria-hidden="true">
          <div className="rv-flap-front">
            {flap.map((line) => (
              <p key={line} className="rv-ink rv-letter-line rv-letter-line--small">
                {line}
              </p>
            ))}
          </div>
          <div className="rv-flap-back">
            <span className="mark mark-wordmark rv-flap-mark" />
          </div>
        </div>
        <div className="rv-letter-seal">{phase !== "fold" && <WaxSeal pressing={phase === "seal"} tilt={-6} sizes="(max-width: 767px) 72px, 112px" testId="book-seal" />}</div>
      </div>
      <div className="rv-message on-dark">
        <p className="rv-message-title" data-testid="sealed-message">
          {message}
        </p>
        {children}
      </div>
    </div>
  );
}
