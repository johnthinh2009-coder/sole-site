"use client";

import { type FormEvent, useCallback, useId, useRef, useState, useSyncExternalStore } from "react";
import {
  type BookingErrors,
  type BookingField,
  type BookingInput,
  MAX_NOTES,
  bookingDays,
  bookingIcs,
  formatTime,
  shortDate,
  slotGroups,
  validateBooking,
} from "@/lib/booking";
import { business, site } from "@/lib/content";
import { LIMITS, carry, switchKind } from "@/lib/bookCarry";
import { IconMinus, IconPlus } from "@/components/Icons";
import { type SavedBooking, bookings } from "@/lib/store";
import { CardHead, InkField, PickerTray, SealedLetter, noSubscription } from "@/components/Reservation";

const empty: BookingInput = { name: "", phone: "", email: "", date: "", time: "", guests: "2", notes: "" };
/** start from what was chosen on another tab (guests, day, time, name) */
const fromCarry = (): BookingInput => {
  const c = carry.get();
  return { ...empty, guests: String(Math.max(LIMITS.table.min, Math.min(LIMITS.table.max, c.guests))), date: c.date, time: c.time, name: c.name };
};
/** the order of the lines on the card: the first problem in this order takes the focus */
const order: BookingField[] = ["guests", "date", "time", "name", "phone", "email", "notes"];
type Picker = "date" | "time" | null;

/**
 * Table: the reservation card's lines (guests, day, time, name, phone, email,
 * a note), written in gold ink. On a good request the card folds and is sealed.
 * Validation is lib/booking's; nothing is sent anywhere in this demo.
 */
export function BookingTable() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<BookingInput>(fromCarry);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [confirmed, setConfirmed] = useState<SavedBooking | null>(null);
  const [picker, setPicker] = useState<Picker>(null);
  // "today" is only known in the browser (the page is pre-built)
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);

  const guests = Math.max(1, Math.min(LIMITS.table.max, Number(values.guests) || 1));
  const dayLabel = values.date ? shortDate(values.date) : "";
  const timeLabel = values.time ? formatTime(values.time) : "";

  const focusField = (field: string) => formRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`)?.focus();
  const closePicker = useCallback(() => {
    setPicker((open) => {
      if (open) formRef.current?.querySelector<HTMLElement>(`[data-field="${open}"]`)?.focus();
      return null;
    });
  }, []);

  const apply = (next: BookingInput) => {
    setValues(next);
    carry.set({ guests: Number(next.guests) || 1, date: next.date, time: next.time, name: next.name });
    if (submitted) {
      const result = validateBooking(next);
      setErrors(result.ok ? {} : result.errors);
    }
  };
  const update = (field: BookingField, value: string) => apply({ ...values, [field]: value });
  const stepGuests = (delta: number) => {
    const next = guests + delta;
    // a 9th guest makes it a function: the guests (and day, time, name) go with you
    if (next > LIMITS.table.max) {
      carry.set({ guests: next });
      switchKind("function");
      return;
    }
    update("guests", String(Math.max(LIMITS.table.min, next)));
  };

  const chooseDate = (iso: string) => {
    // a time that has already gone on the new day is cleared
    const stillFree = slotGroups(iso).some((group) => group.slots.some((slot) => slot.time === values.time && !slot.disabled));
    const next = { ...values, date: iso, time: stillFree ? values.time : "" };
    apply(next);
    if (next.time) {
      setPicker(null);
      focusField("date");
    } else setPicker("time");
  };
  const chooseTime = (time: string) => {
    update("time", time);
    setPicker(null);
    focusField("time");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setPicker(null);
    const result = validateBooking(values);
    if (!result.ok) {
      setErrors(result.errors);
      const first = order.find((field) => result.errors[field]);
      if (first) focusField(first);
      return;
    }
    setErrors({});
    setConfirmed(bookings.saveBooking(result.booking));
    carry.lift();
  };

  if (confirmed) {
    const ics = bookingIcs(confirmed, confirmed.reference, { name: business.fullName, address: `${business.address.value}${business.address.demo ? " (sample address)" : ""}`, phone: "" });
    const party = confirmed.guests === 1 ? "1 guest" : `${confirmed.guests} guests`;
    return (
      <SealedLetter
        label="Table reservation"
        lines={[confirmed.name, party, `${shortDate(confirmed.date)} · ${formatTime(confirmed.time)}`]}
        flap={[confirmed.phone, confirmed.notes].filter(Boolean)}
        message={site.book.requested}
        testId="booking-confirmation"
      >
        <p className="rv-received">
          A table for {party} on {shortDate(confirmed.date)} at {formatTime(confirmed.time)}, under the name {confirmed.name}. Request received, {confirmed.name.split(" ")[0]}. We&rsquo;ll call you on{" "}
          <span className="tabular-nums">{confirmed.phone}</span>.
        </p>
        <div className="rv-actions">
          <button type="button" className="btn btn-gold" onClick={() => setConfirmed(null)} data-testid="booking-change">
            Change details
          </button>
          <a className="btn btn-ivory" href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`} download="sole-table.ics" data-testid="booking-ics">
            Add to calendar (.ics)
          </a>
        </div>
        <p className="note rv-demo">Demo only: this request stayed in your browser and was not sent to the café. Reference {confirmed.reference}.</p>
      </SealedLetter>
    );
  }

  const days = hydrated ? bookingDays() : [];
  const groups = hydrated ? slotGroups(values.date) : [];

  return (
    <form ref={formRef} className="rv-form" onSubmit={submit} noValidate data-testid="booking-form" data-ready={hydrated || undefined}>
      <CardHead label="Book a table" title={site.book.table} sub="Brunch, a long lunch or a spritz. We’ll call you to confirm." />
      <p className="bk-sentence" data-testid="table-sentence">
        A table for{" "}
        <span className="bk-token bk-step" role="group" aria-label="Guests">
          <button type="button" onClick={() => stepGuests(-1)} disabled={guests <= LIMITS.table.min} aria-label="One fewer" data-testid="guests-minus">
            <IconMinus size={14} />
          </button>
          <output aria-live="polite" data-testid="guests-value" data-field="guests">
            {guests === 1 ? "1 guest" : `${guests} guests`}
          </output>
          <button type="button" onClick={() => stepGuests(1)} aria-label={guests >= LIMITS.table.max ? "One more (that makes it a function)" : "One more"} data-testid="guests-plus">
            <IconPlus size={14} />
          </button>
        </span>{" "}
        on{" "}
        <button type="button" className="bk-token bk-pick" data-field="date" data-empty={!dayLabel || undefined} aria-haspopup="dialog" aria-expanded={picker === "date"} onClick={() => setPicker(picker === "date" ? null : "date")} data-testid="token-date">
          {dayLabel || "a day"}
        </button>{" "}
        at{" "}
        <button type="button" className="bk-token bk-pick" data-field="time" data-empty={!timeLabel || undefined} aria-haspopup="dialog" aria-expanded={picker === "time"} onClick={() => setPicker(picker === "time" ? null : "time")} data-testid="token-time">
          {timeLabel || "a time"}
        </button>
        , under the name{" "}
        <label className="bk-token bk-name">
          <span className="sr-only">Name</span>
          <input
            id={`${uid}-name`}
            data-field="name"
            value={values.name}
            placeholder="your name"
            onChange={(event) => update("name", event.target.value)}
            autoComplete="name"
            maxLength={70}
            size={Math.max(9, values.name.length + 1)}
            aria-invalid={errors.name ? true : undefined}
            data-testid="token-name"
          />
        </label>
        .
      </p>
      {(errors.guests || errors.date || errors.time || errors.name) && (
        <ul className="bk-errors">
          {(["guests", "date", "time", "name"] as const).map((field) =>
            errors[field] ? (
              <li key={field} className="rv-error" data-testid={`error-${field}`}>
                {errors[field]}
              </li>
            ) : null,
          )}
        </ul>
      )}
      {guests >= LIMITS.table.suggest && (
        <p className="bk-suggest" data-testid="table-suggest">
          {guests} is a long table, and we can do it. From 9, it&rsquo;s a function, with a package and the space to yourselves.{" "}
          <button type="button" className="text-link" onClick={() => switchKind("function")}>
            Plan a function instead
          </button>
        </p>
      )}
      <div className="rv-lines">
        {picker && (
          <PickerTray title={picker === "date" ? "Choose a day" : values.date ? `Choose a time for ${dayLabel}` : "Choose a time"} onClose={closePicker} testId={`picker-${picker}`}>
            {picker === "date" ? (
              <ul className="bk-chips" data-testid="day-chips">
                {days.map((day) => (
                  <li key={day.iso}>
                    <button type="button" className="bk-chip" aria-pressed={values.date === day.iso} disabled={day.disabled} onClick={() => chooseDate(day.iso)} data-day={day.iso}>
                      {day.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              groups.map((group) => (
                <div key={group.label} className="bk-slot-group">
                  <p className="bk-slot-label">{group.label}</p>
                  <ul className="bk-chips" data-testid={`slots-${group.label.toLowerCase()}`}>
                    {group.slots.map((slot) => (
                      <li key={slot.time}>
                        <button type="button" className="bk-chip" aria-pressed={values.time === slot.time} disabled={slot.disabled} onClick={() => chooseTime(slot.time)} data-slot={slot.time}>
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

        <InkField id={`${uid}-phone`} field="phone" label="Phone" value={values.phone} onChange={(v) => update("phone", v)} error={errors.phone} type="tel" inputMode="tel" autoComplete="tel" required />
        <InkField id={`${uid}-email`} field="email" label="Email" hint="(optional)" value={values.email} onChange={(v) => update("email", v)} error={errors.email} type="email" autoComplete="email" />
        <InkField
          id={`${uid}-notes`}
          field="notes"
          label="Anything we should know?"
          hint="(optional)"
          value={values.notes}
          onChange={(v) => update("notes", v)}
          error={errors.notes}
          maxLength={MAX_NOTES + 50}
          wide
        />
      </div>
      <div className="rv-submit">
        <button type="submit" className="btn btn-primary" data-testid="booking-submit">
          Request this table
        </button>
        <p className="note">Demo form: nothing is sent.</p>
      </div>
    </form>
  );
}
