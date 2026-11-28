"use client";

import { type FormEvent, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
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
import { business, site } from "@/lib/content";
import { carry } from "@/lib/bookCarry";
import { type SavedEnquiry, bookings } from "@/lib/store";
import { IconMinus, IconPlus } from "@/components/Icons";
import { CardHead, InkField, PickLine, PickerTray, SealedLetter, SelectLine, StepLine, noSubscription } from "@/components/Reservation";

const HEAD: Record<EnquiryKind, [string, string, string]> = {
  function: ["Functions", site.book.function, "Birthdays, showers, long lunches. Tell us the plan; we’ll call you with a quote."],
  catering: ["Catering", site.book.catering, "Pick-up or delivery, from the deli. Tell us how many; we’ll call you with a quote."],
};

type Picker = "date" | "time" | null;
/** the order of the lines on the card: the first problem in this order takes the focus */
const order: EnquiryField[] = ["occasion", "people", "date", "time", "package", "platters", "phone", "email", "notes"];

/**
 * Function or catering: a quote request on the reservation card. Nothing is
 * confirmed: ŚOLE calls back with a quote. Stored in this browser only;
 * listed under My bookings.
 */
export function EnquiryForm({ kind }: { kind: EnquiryKind }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const range = kind === "function" ? FUNCTION_GUESTS : CATERING_PEOPLE;
  // guests, day and time carry over from the other tabs
  const [people, setPeopleState] = useState(() => Math.max(range.min, Math.min(range.max, carry.get().guests)));
  const [occasion, setOccasionState] = useState(occasions[0]);
  const [packageId, setPackageId] = useState(packages.some((p) => p.id === "brunch-table") ? "brunch-table" : packages[0].id);
  const [method, setMethodState] = useState<"pick-up" | "delivery">("pick-up");
  const [talk, setTalk] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({ [platters[0].id]: 2 });
  const [date, setDateState] = useState(() => carry.get().date);
  const [time, setTimeState] = useState(() => carry.get().time);
  const setPeople = (update: (n: number) => number) =>
    setPeopleState((n) => {
      const next = update(n);
      carry.set({ guests: next });
      return next;
    });
  const setDate = (value: string) => {
    setDateState(value);
    carry.set({ date: value });
  };
  const setTime = (value: string) => {
    setTimeState(value);
    carry.set({ time: value });
  };
  const setOccasion = (value: string) => {
    setOccasionState(value);
    carry.set({ occasion: value });
  };
  const setMethod = (value: "pick-up" | "delivery") => {
    setMethodState(value);
    carry.set({ method: value });
  };
  useEffect(() => {
    carry.set(kind === "function" ? { guests: people, occasion } : { guests: people, method, occasion: "" });
    // the visual follows this tab from the moment it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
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

  const closePicker = useCallback(() => {
    setPicker((open) => {
      if (open) formRef.current?.querySelector<HTMLElement>(`[data-field="${open}"]`)?.focus();
      return null;
    });
  }, []);
  const step = (delta: number) => {
    // past the top: a bigger party is a conversation, not a form
    setTalk(delta > 0 && people >= range.max);
    setPeople((n) => Math.max(range.min, Math.min(range.max, n + delta)));
  };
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
    carry.lift();
  };

  const pkg = packages.find((p) => p.id === packageId) ?? packages[0];
  const needed = plattersFor(people);
  const platterTotal = Object.values(counts).reduce((a, b) => a + b, 0);

  if (sent) {
    return (
      <SealedLetter
        label={kind === "function" ? "Function enquiry" : "Catering enquiry"}
        lines={[sent.summary, `${shortDate(sent.date)} · ${formatTime(sent.time)}`]}
        flap={[sent.phone, sent.notes].filter(Boolean)}
        message={site.book.quoted}
        testId="enquiry-sent"
      >
        <p className="rv-received">
          {sent.summary}, {shortDate(sent.date)} at {formatTime(sent.time)}. We&rsquo;ll call you on <span className="tabular-nums">{sent.phone}</span>.
        </p>
        <div className="rv-actions">
          <button type="button" className="btn btn-gold" onClick={() => setSent(null)} data-testid="enquiry-again">
            Change details
          </button>
        </div>
        <p className="note rv-demo">
          Demo only: this request stayed in your browser and was not sent to the café. Reference {sent.reference}. It&rsquo;s listed under My bookings.
        </p>
      </SealedLetter>
    );
  }

  const days = hydrated ? bookingDays() : [];
  const groups = hydrated ? slotGroups(date) : [];
  const dayLabel = date ? shortDate(date) : "";
  const timeLabel = time ? formatTime(time) : "";
  const peopleLabel = `${people} ${kind === "function" ? "guests" : "people"}`;

  return (
    <form ref={formRef} className="rv-form" onSubmit={submit} noValidate data-testid={`${kind}-form`} data-ready={hydrated || undefined}>
      <CardHead label={HEAD[kind][0]} title={HEAD[kind][1]} sub={HEAD[kind][2]} />
      <div className="rv-lines">
        {kind === "function" ? (
          <SelectLine id={`${uid}-occasion`} field="occasion" label="Occasion" value={occasion} onChange={setOccasion} options={occasions.map((o) => [o, o])} testId="token-occasion" />
        ) : (
          <div className="rv-line">
            <span className="rv-label" id={`${uid}-method`}>
              Pick-up or delivery
            </span>
            <span className="rv-toggle" role="radiogroup" aria-labelledby={`${uid}-method`} data-testid="token-method">
              {(["pick-up", "delivery"] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={method === m} onClick={() => setMethod(m)} data-method={m}>
                  {m === "pick-up" ? "Pick-up" : "Delivery"}
                </button>
              ))}
            </span>
          </div>
        )}
        <StepLine
          label={kind === "function" ? "Guests" : "People"}
          value={peopleLabel}
          onStep={step}
          min={people <= range.min}
          max={kind === "catering" && people >= range.max}
          error={errors.people}
          field="people"
          ids={{ minus: "people-minus", plus: "people-plus", value: "people-value" }}
        />
        {talk && kind === "function" && (
          <p className="bk-suggest rv-line--wide" data-testid="talk-to-us">
            More than {range.max}? Let&rsquo;s talk it through:{" "}
            <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="text-link">
              message us on Instagram<span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        )}
        <PickLine id={`${uid}-date`} field="date" label="Day" value={dayLabel} empty="Choose a day" open={picker === "date"} onToggle={() => setPicker(picker === "date" ? null : "date")} error={errors.date} testId="token-date" />
        <PickLine id={`${uid}-time`} field="time" label="Time" value={timeLabel} empty="Choose a time" open={picker === "time"} onToggle={() => setPicker(picker === "time" ? null : "time")} error={errors.time} testId="token-time" />

        {picker && (
          <PickerTray title={picker === "date" ? "Choose a day" : date ? `Choose a time for ${dayLabel}` : "Choose a time"} onClose={closePicker} testId={`picker-${picker}`}>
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
          </PickerTray>
        )}

        {kind === "function" && (
          <SelectLine id={`${uid}-package`} field="package" label="Package" value={packageId} onChange={setPackageId} options={packages.map((p) => [p.id, p.name])} testId="token-package" wide />
        )}
      </div>

      {kind === "function" ? (
        <div className="rv-list" data-testid="package-detail">
          <p className="rv-list-name">
            {pkg.name} <span className="rv-price">{formatPP(pkg.perPerson)}</span>
          </p>
          <p className="rv-list-line">{pkg.line}</p>
          <ul className="rv-courses">
            {pkg.courses.map((course) => (
              <li key={course.label}>
                <b>{course.label}:</b> {course.choices.map((c) => c.name).join(", ")}
              </li>
            ))}
          </ul>
          {errors.package && <p className="rv-error">{errors.package}</p>}
        </div>
      ) : (
        <div className="rv-list" data-testid="platter-list">
          <ul>
            {platters.map((platter) => (
              <li key={platter.id} className="rv-platter">
                <span>
                  <span className="rv-list-name">
                    {platter.name} <span className="rv-price">{formatPP(platter.perPerson)}</span>
                  </span>
                  <span className="rv-list-line">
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
                  <button
                    type="button"
                    onClick={() => setCount(platter.id, (counts[platter.id] ?? 0) + 1)}
                    aria-label={`One more ${platter.name} platter`}
                    data-field={platter.id === platters[0].id ? "platters" : undefined}
                    data-testid={`platter-plus-${platter.id}`}
                  >
                    <IconPlus size={14} />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <p className="rv-list-note" data-testid="platter-note">
            {platterTotal} {platterTotal === 1 ? "platter" : "platters"} chosen; about {needed} {needed === 1 ? "feeds" : "feed"} {people} people.
          </p>
          {errors.platters && (
            <p className="rv-error" data-testid="error-platters">
              {errors.platters}
            </p>
          )}
        </div>
      )}
      <p className="note rv-pricing">Demo pricing, from the sample menu prices; your quote may differ.</p>

      <div className="rv-lines">
        <InkField id={`${uid}-phone`} field="phone" label="Phone" value={phone} onChange={setPhone} error={errors.phone} type="tel" inputMode="tel" autoComplete="tel" required />
        <InkField id={`${uid}-email`} field="email" label="Email" hint="(optional)" value={email} onChange={setEmail} error={errors.email} type="email" autoComplete="email" />
        <InkField id={`${uid}-notes`} field="notes" label="Notes" hint="(dietaries, budget)" value={notes} onChange={setNotes} error={errors.notes} maxLength={600} wide />
      </div>

      <div className="rv-submit">
        <button type="submit" className="btn btn-primary" data-testid="enquiry-submit">
          Request a quote
        </button>
        <p className="note">Demo form: nothing is sent.</p>
      </div>
    </form>
  );
}
