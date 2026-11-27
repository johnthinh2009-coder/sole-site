"use client";

import { type FormEvent, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { bookingDays, formatTime, shortDate, slotGroups, toIsoDate } from "@/lib/booking";
import {
  CATERING_PEOPLE,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryInput,
  type EnquiryKind,
  FUNCTION_GUESTS,
  enquirySummary,
  formatPP,
  occasions,
  packages,
  platters,
  plattersFor,
  validateEnquiry,
} from "@/lib/functions";
import { type ImageAsset, site } from "@/lib/content";
import { type SavedEnquiry, bookings } from "@/lib/store";
import { IconClose, IconMinus, IconPlus } from "@/components/Icons";
import { FunctionScene, PlatterScene } from "@/components/EnquiryScenes";

const HEAD: Record<EnquiryKind, [string, string, string]> = {
  function: ["Functions", site.book.function, "Birthdays, showers, long lunches. Tell us the plan; we’ll call you with a quote."],
  catering: ["Catering", site.book.catering, "Pick-up or delivery, from the deli. Tell us how many; we’ll call you with a quote."],
};

type Picker = "date" | "time" | null;
const noSubscription = () => () => {};
/** the order the sentence reads in: the first problem in this order takes the focus */
const order: EnquiryField[] = ["occasion", "people", "date", "time", "package", "platters", "phone", "email", "notes"];

/**
 * Function or catering: a quote request in the same fill-in-the-sentence
 * style as a table booking. Nothing is confirmed: ŚOLE calls back with a
 * quote. Stored in this browser only; listed under My bookings.
 */
export type SceneAssets = { settings: ImageAsset[]; food: ImageAsset[]; garnish: ImageAsset[]; marble: ImageAsset; board: ImageAsset };

export function EnquiryForm({ kind, scene: assets }: { kind: EnquiryKind; scene: SceneAssets }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const range = kind === "function" ? FUNCTION_GUESTS : CATERING_PEOPLE;
  const [people, setPeople] = useState(20);
  const [occasion, setOccasion] = useState(occasions[0]);
  const [packageId, setPackageId] = useState(packages.some((p) => p.id === "brunch-table") ? "brunch-table" : packages[0].id);
  const [method, setMethod] = useState<"pick-up" | "delivery">("pick-up");
  const [counts, setCounts] = useState<Record<string, number>>({ [platters[0].id]: 2 });
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [picker, setPicker] = useState<Picker>(null);
  const [submitted, setSubmitted] = useState(false);
  const [sent, setSent] = useState<SavedEnquiry | null>(null);

  const input = (): EnquiryInput =>
    kind === "function"
      ? { kind, people, date, time, phone, email, notes, occasion, packageId }
      : { kind, people, date, time, phone, email, notes, method, platters: counts };
  const isPast = (iso: string) => iso < toIsoDate(new Date());

  // errors show (and update live) once a submit has been tried
  const errors: EnquiryErrors = submitted ? validateEnquiry(input(), isPast) : {};

  useEffect(() => {
    if (!picker) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setPicker(null);
      formRef.current?.querySelector<HTMLElement>(`[data-field="${picker}"]`)?.focus();
    };
    document.addEventListener("keydown", onKey);
    formRef.current?.querySelector<HTMLElement>(".bk-tray-panel button:not([disabled])")?.focus({ preventScroll: true });
    return () => document.removeEventListener("keydown", onKey);
  }, [picker]);

  const step = (delta: number) => setPeople((n) => Math.max(range.min, Math.min(range.max, n + delta)));
  const setCount = (id: string, n: number) => setCounts((c) => ({ ...c, [id]: Math.max(0, Math.min(20, n)) }));

  const chooseDate = (iso: string) => {
    setDate(iso);
    const free = slotGroups(iso).some((g) => g.slots.some((s) => s.time === time && !s.disabled));
    if (!free) setTime("");
    setPicker(free && time ? null : "time");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setPicker(null);
    const found = validateEnquiry(input(), isPast);
    const first = order.find((field) => found[field]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    const data = input();
    const details: Record<string, string | number> =
      kind === "function"
        ? { occasion, package: packages.find((p) => p.id === packageId)?.name ?? packageId }
        : { method, ...Object.fromEntries(Object.entries(counts).filter(([, n]) => n > 0).map(([id, n]) => [platters.find((p) => p.id === id)?.name ?? id, n])) };
    setSent(bookings.saveEnquiry({ kind, summary: enquirySummary(data), people, date, time, phone: phone.trim(), email: email.trim(), notes: notes.trim(), details }));
  };

  const pkg = packages.find((p) => p.id === packageId) ?? packages[0];
  const needed = plattersFor(people);
  const describe = (field: EnquiryField) => (errors[field] ? `${uid}-${field}-error` : undefined);
  const error = (field: EnquiryField) =>
    errors[field] ? (
      <p id={`${uid}-${field}-error`} className="bk-error" data-testid={`error-${field}`}>
        {errors[field]}
      </p>
    ) : null;

  const platterTotal = Object.values(counts).reduce((a, b) => a + b, 0);
  const scene =
    kind === "function" ? (
      <FunctionScene guests={people} settings={assets.settings} marble={assets.marble} />
    ) : (
      <PlatterScene platters={platterTotal} food={assets.food} garnish={assets.garnish} board={assets.board} marble={assets.marble} />
    );
  const head = (
    <header className="bk-head">
      <p className="caps caps--gold">{HEAD[kind][0]}</p>
      <h1 className="page-title">{HEAD[kind][1]}</h1>
      <p className="page-sub">{HEAD[kind][2]}</p>
    </header>
  );

  if (sent) {
    return (
      <div className="bk-grid">
        {head}
        <div className="bk-scene">{scene}</div>
        <div className="bk-form" role="status" data-testid="enquiry-sent">
          <p className="bk-sentence bk-sentence--done">{site.book.quote}</p>
          <p className="bk-received">
            {sent.summary}, {shortDate(sent.date)} at {formatTime(sent.time)}. We&rsquo;ll call you on <span className="tabular-nums">{sent.phone}</span>.
          </p>
          <div className="bk-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setSent(null)} data-testid="enquiry-again">
              Change details
            </button>
          </div>
          <p className="note bk-demo">
            Demo only: this request stayed in your browser and was not sent to the café. Reference {sent.reference}. It&rsquo;s listed under My bookings.
          </p>
        </div>
      </div>
    );
  }

  const days = hydrated ? bookingDays() : [];
  const groups = hydrated ? slotGroups(date) : [];
  const dayLabel = date ? shortDate(date) : "";
  const timeLabel = time ? formatTime(time) : "";

  const stepper = (
    <span className="bk-token bk-stepper" role="group" aria-label={kind === "function" ? "Guests" : "People"} data-invalid={errors.people ? true : undefined}>
      <button type="button" onClick={() => step(-1)} disabled={people <= range.min} aria-label="One fewer" data-testid="people-minus">
        <IconMinus size={14} />
      </button>
      <output className="bk-token-value bk-token-value--wide" aria-live="polite" data-testid="people-value">
        {people} {kind === "function" ? "guests" : "people"}
      </output>
      <button type="button" onClick={() => step(1)} disabled={people >= range.max} aria-label="One more" data-field="people" data-testid="people-plus">
        <IconPlus size={14} />
      </button>
    </span>
  );
  const dayToken = (
    <button
      type="button"
      className="bk-token bk-token-btn"
      data-field="date"
      data-empty={!date || undefined}
      aria-haspopup="dialog"
      aria-expanded={picker === "date"}
      data-invalid={errors.date ? true : undefined}
      aria-describedby={describe("date")}
      onClick={() => setPicker(picker === "date" ? null : "date")}
      data-testid="token-date"
    >
      {dayLabel || "a day"}
    </button>
  );
  const timeToken = (
    <button
      type="button"
      className="bk-token bk-token-btn"
      data-field="time"
      data-empty={!time || undefined}
      aria-haspopup="dialog"
      aria-expanded={picker === "time"}
      data-invalid={errors.time ? true : undefined}
      aria-describedby={describe("time")}
      onClick={() => setPicker(picker === "time" ? null : "time")}
      data-testid="token-time"
    >
      {timeLabel || "a time"}
    </button>
  );
  /** an inline select styled as a token */
  const selectToken = (field: EnquiryField, value: string, onChange: (v: string) => void, options: Array<[string, string]>, label: string, testId: string) => (
    <span className="bk-token bk-select" data-invalid={errors[field] ? true : undefined}>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} data-field={field} data-testid={testId}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </span>
  );

  return (
    <div className="bk-grid">
      {head}
      <div className="bk-scene">{scene}</div>
      <form ref={formRef} className="bk-form" onSubmit={submit} noValidate data-testid={`${kind}-form`} data-ready={hydrated || undefined}>
        {kind === "function" ? (
          <p className="bk-sentence">
            A {selectToken("occasion", occasion, setOccasion, occasions.map((o) => [o, o]), "Occasion", "token-occasion")} for {stepper} on {dayToken} at {timeToken}
            , with the {selectToken("package", packageId, setPackageId, packages.map((p) => [p.id, p.name]), "Package", "token-package")} package.
          </p>
        ) : (
          <p className="bk-sentence">
            Platters for {stepper},{" "}
            {selectToken(
              "people",
              method,
              (v) => setMethod(v as "pick-up" | "delivery"),
              [
                ["pick-up", "pick-up"],
                ["delivery", "delivery"],
              ],
              "Pick-up or delivery",
              "token-method",
            )}
            , on {dayToken} at {timeToken}.
          </p>
        )}

        {picker && (
          <div className="bk-tray" role="dialog" aria-label={picker === "date" ? "Choose a day" : "Choose a time"} data-testid={`picker-${picker}`}>
            <button type="button" className="bk-tray-scrim" onClick={() => setPicker(null)} aria-label="Close" tabIndex={-1} />
            <div className="bk-tray-panel">
              <div className="bk-tray-head">
                <p className="bk-tray-title">{picker === "date" ? "Choose a day" : date ? `Choose a time for ${dayLabel}` : "Choose a time"}</p>
                <button type="button" className="bk-tray-close" onClick={() => setPicker(null)} aria-label="Close">
                  <IconClose size={16} />
                </button>
              </div>
              {picker === "date" ? (
                <ul className="bk-chips" data-testid="day-chips">
                  {days.map((day) => (
                    <li key={day.iso}>
                      <button type="button" className="bk-chip" aria-pressed={date === day.iso} disabled={day.disabled} onClick={() => chooseDate(day.iso)} data-day={day.iso}>
                        {day.label}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                groups.map((group) => (
                  <div key={group.label} className="bk-slot-group">
                    <p className="bk-slot-label">{group.label}</p>
                    <ul className="bk-chips">
                      {group.slots.map((slot) => (
                        <li key={slot.time}>
                          <button
                            type="button"
                            className="bk-chip"
                            aria-pressed={time === slot.time}
                            disabled={slot.disabled}
                            onClick={() => {
                              setTime(slot.time);
                              setPicker(null);
                            }}
                            data-slot={slot.time}
                          >
                            {slot.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <div className="bk-errors">
          {error("occasion")}
          {error("people")}
          {error("date")}
          {error("time")}
          {error("package")}
        </div>

        {kind === "function" ? (
          <div className="fx-package" data-testid="package-detail">
            <p className="fx-package-name">
              {pkg.name} <span className="fx-price">{formatPP(pkg.perPerson)}</span>
            </p>
            <p className="fx-package-line">{pkg.line}</p>
            <ul className="fx-courses">
              {pkg.courses.map((course) => (
                <li key={course.label}>
                  <b>{course.label}:</b> {course.choices.map((c) => c.name).join(", ")}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="fx-platters" data-testid="platter-list">
            <ul>
              {platters.map((platter) => (
                <li key={platter.id} className="fx-platter">
                  <span>
                    <span className="fx-package-name">
                      {platter.name} <span className="fx-price">{formatPP(platter.perPerson)}</span>
                    </span>
                    <span className="fx-package-line">
                      {platter.line} Serves {platter.serves}.
                    </span>
                  </span>
                  <span className="qty" role="group" aria-label={`${platter.name} platters`}>
                    <button type="button" onClick={() => setCount(platter.id, (counts[platter.id] ?? 0) - 1)} disabled={!counts[platter.id]} aria-label={`One fewer ${platter.name} platter`} data-testid={`platter-minus-${platter.id}`}>
                      <IconMinus size={14} />
                    </button>
                    <span className="price" data-testid={`platter-qty-${platter.id}`}>
                      {counts[platter.id] ?? 0}
                    </span>
                    <button type="button" onClick={() => setCount(platter.id, (counts[platter.id] ?? 0) + 1)} aria-label={`One more ${platter.name} platter`} data-field={platter.id === platters[0].id ? "platters" : undefined} data-testid={`platter-plus-${platter.id}`}>
                      <IconPlus size={14} />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
            <p className="fx-platters-note" data-testid="platter-note">
              {platterTotal} {platterTotal === 1 ? "platter" : "platters"} chosen; about {needed} {needed === 1 ? "feeds" : "feed"} {people} people.
            </p>
            {error("platters")}
          </div>
        )}
        <p className="note">Demo pricing, from the sample menu prices; your quote may differ.</p>

        <div className="bk-fields">
          <div className="bk-field">
            <label htmlFor={`${uid}-phone`}>Phone</label>
            <input id={`${uid}-phone`} name="phone" data-field="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="04xx xxx xxx" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={errors.phone ? true : undefined} aria-describedby={describe("phone")} required />
            {error("phone")}
          </div>
          <div className="bk-field">
            <label htmlFor={`${uid}-email`}>
              Email <span>(optional)</span>
            </label>
            <input id={`${uid}-email`} name="email" data-field="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={errors.email ? true : undefined} aria-describedby={describe("email")} />
            {error("email")}
          </div>
          <div className="bk-field bk-field--wide">
            <label htmlFor={`${uid}-notes`}>
              Notes <span>(dietaries, budget)</span>
            </label>
            <input id={`${uid}-notes`} name="notes" data-field="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Vegetarian, gluten free, a rough budget…" maxLength={600} aria-invalid={errors.notes ? true : undefined} aria-describedby={describe("notes")} />
            {error("notes")}
          </div>
        </div>

        <div className="bk-submit">
          <button type="submit" className="btn btn-primary bk-submit-btn" data-testid="enquiry-submit">
            Request a quote
          </button>
          <p className="note">Demo form: nothing is sent.</p>
        </div>
      </form>
    </div>
  );
}
