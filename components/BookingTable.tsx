"use client";

import { type FormEvent, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import {
  type BookingErrors,
  type BookingField,
  type BookingInput,
  MAX_GUESTS,
  MAX_NOTES,
  bookingDays,
  bookingIcs,
  formatTime,
  shortDate,
  slotGroups,
  validateBooking,
} from "@/lib/booking";
import { type ImageAsset, business, site } from "@/lib/content";
import { type SavedBooking, bookings } from "@/lib/store";
import { TableScene } from "@/components/TableScene";
import { IconClose, IconMinus, IconPlus } from "@/components/Icons";

const empty: BookingInput = { name: "", phone: "", email: "", date: "", time: "", guests: "2", notes: "" };
/** the order the sentence reads in: the first problem in this order takes the focus */
const order: BookingField[] = ["guests", "date", "time", "name", "phone", "email", "notes"];
type Picker = "date" | "time" | null;

const noSubscription = () => () => {};

/**
 * "Save us a seat": the booking request as one sentence with editable tokens
 * (guests stepper, day chips, time chips, name), the contact details below,
 * and the marble table beside it, which sets itself as you go. Validation is lib/booking's;
 * nothing is sent anywhere in this demo.
 */
export function BookingTable({ settings, marble }: { settings: ImageAsset[]; marble: ImageAsset }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<BookingInput>(empty);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [confirmed, setConfirmed] = useState<SavedBooking | null>(null);
  const [picker, setPicker] = useState<Picker>(null);
  // "today" is only known in the browser (the page is pre-built)
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);

  const guests = Math.max(1, Math.min(MAX_GUESTS, Number(values.guests) || 1));
  const dayLabel = values.date ? shortDate(values.date) : "";
  const timeLabel = values.time ? formatTime(values.time) : "";

  const focusField = (field: string) => formRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`)?.focus();

  const apply = (next: BookingInput) => {
    setValues(next);
    if (submitted) {
      const result = validateBooking(next);
      setErrors(result.ok ? {} : result.errors);
    }
  };
  const update = (field: BookingField, value: string) => apply({ ...values, [field]: value });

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

  // Escape closes an open picker and hands the focus back to its token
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
  };

  const describe = (field: BookingField) => (errors[field] ? `${uid}-${field}-error` : undefined);
  const error = (field: BookingField) =>
    errors[field] ? (
      <p id={`${uid}-${field}-error`} className="bk-error" data-testid={`error-${field}`}>
        {errors[field]}
      </p>
    ) : null;

  const scene = (
    <div className="bk-scene">
      <TableScene guests={confirmed ? confirmed.guests : guests} name={values.name} day={dayLabel} time={timeLabel} notes={values.notes} confirmed={Boolean(confirmed)} settings={settings} marble={marble} />
    </div>
  );

  const head = (
    <header className="bk-head">
      <p className="caps caps--gold">Book a table</p>
      <h1 className="page-title">{site.book.table}</h1>
      <p className="page-sub">Brunch, a long lunch or a spritz. We&rsquo;ll call you to confirm.</p>
    </header>
  );

  if (confirmed) {
    const ics = bookingIcs(confirmed, confirmed.reference, { name: business.fullName, address: `${business.address.value}${business.address.demo ? " (sample address)" : ""}`, phone: "" });
    return (
      <div className="bk-grid">
        {head}
        {scene}
        <div className="bk-form" role="status" data-testid="booking-confirmation">
          <p className="bk-sentence bk-sentence--done">
            A table for <b>{confirmed.guests === 1 ? "1 guest" : `${confirmed.guests} guests`}</b> on <b>{shortDate(confirmed.date)}</b> at <b>{formatTime(confirmed.time)}</b>, under the
            name <b>{confirmed.name}</b>.
          </p>
          <p className="bk-received">
            Request received, {confirmed.name.split(" ")[0]}. We&rsquo;ll call you on <span className="tabular-nums">{confirmed.phone}</span> to confirm.
          </p>
          <div className="bk-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmed(null)} data-testid="booking-change">
              Change details
            </button>
            <a className="btn btn-primary" href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`} download="sole-table.ics" data-testid="booking-ics">
              Add to calendar (.ics)
            </a>
          </div>
          <p className="note bk-demo">
            Demo only: this request stayed in your browser and was not sent to the café. Reference {confirmed.reference}.
          </p>
        </div>
      </div>
    );
  }

  const days = hydrated ? bookingDays() : [];
  const groups = hydrated && values.date ? slotGroups(values.date) : hydrated ? slotGroups("") : [];

  return (
    <div className="bk-grid">
      {head}
      {scene}
      <form ref={formRef} className="bk-form" onSubmit={submit} noValidate data-testid="booking-form" data-ready={hydrated || undefined}>
        <p className="bk-sentence">
          A table for{" "}
          <span className="bk-token bk-stepper" role="group" aria-label="Guests" data-invalid={errors.guests ? true : undefined}>
            <button type="button" onClick={() => update("guests", String(guests - 1))} disabled={guests <= 1} aria-label="One guest fewer" data-testid="guests-minus">
              <IconMinus size={14} />
            </button>
            <output className="bk-token-value" aria-live="polite" data-testid="guests-value">
              {guests === 1 ? "1 guest" : `${guests} guests`}
            </output>
            <button type="button" onClick={() => update("guests", String(guests + 1))} disabled={guests >= MAX_GUESTS} aria-label="One guest more" data-field="guests" data-testid="guests-plus">
              <IconPlus size={14} />
            </button>
          </span>{" "}
          on{" "}
          <button
            type="button"
            className="bk-token bk-token-btn"
            data-field="date"
            data-empty={!values.date || undefined}
            aria-haspopup="dialog"
            aria-expanded={picker === "date"}
            data-invalid={errors.date ? true : undefined}
            aria-describedby={describe("date")}
            onClick={() => setPicker(picker === "date" ? null : "date")}
            data-testid="token-date"
          >
            {dayLabel || "a day"}
          </button>{" "}
          at{" "}
          <button
            type="button"
            className="bk-token bk-token-btn"
            data-field="time"
            data-empty={!values.time || undefined}
            aria-haspopup="dialog"
            aria-expanded={picker === "time"}
            data-invalid={errors.time ? true : undefined}
            aria-describedby={describe("time")}
            onClick={() => setPicker(picker === "time" ? null : "time")}
            data-testid="token-time"
          >
            {timeLabel || "a time"}
          </button>
          , under the name{" "}
          <span className="bk-token bk-name" data-value={values.name || "your name"}>
            <input
              name="name"
              data-field="name"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="your name"
              aria-label="Your name"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={describe("name")}
              autoComplete="name"
              size={1}
              maxLength={70}
              data-testid="token-name"
            />
          </span>
          .
        </p>

        {/* the picker for the open token: a tray under the sentence, a bottom sheet on phones */}
        {picker && (
          <div className="bk-tray" role="dialog" aria-label={picker === "date" ? "Choose a day" : "Choose a time"} data-testid={`picker-${picker}`}>
            <button type="button" className="bk-tray-scrim" onClick={() => setPicker(null)} aria-label="Close" tabIndex={-1} />
            <div className="bk-tray-panel">
              <div className="bk-tray-head">
                <p className="bk-tray-title">{picker === "date" ? "Choose a day" : values.date ? `Choose a time for ${dayLabel}` : "Choose a time"}</p>
                <button type="button" className="bk-tray-close" onClick={() => setPicker(null)} aria-label="Close">
                  <IconClose size={16} />
                </button>
              </div>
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
            </div>
          </div>
        )}

        <div className="bk-errors">
          {error("guests")}
          {error("date")}
          {error("time")}
          {error("name")}
        </div>

        <div className="bk-fields">
          <div className="bk-field">
            <label htmlFor={`${uid}-phone`}>Phone</label>
            <input
              id={`${uid}-phone`}
              name="phone"
              data-field="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="04xx xxx xxx"
              value={values.phone}
              onChange={(event) => update("phone", event.target.value)}
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={describe("phone")}
              required
            />
            {error("phone")}
          </div>
          <div className="bk-field">
            <label htmlFor={`${uid}-email`}>
              Email <span>(optional)</span>
            </label>
            <input
              id={`${uid}-email`}
              name="email"
              data-field="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => update("email", event.target.value)}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={describe("email")}
            />
            {error("email")}
          </div>
          <div className="bk-field bk-field--wide">
            <label htmlFor={`${uid}-notes`}>
              Anything we should know? <span>(optional)</span>
            </label>
            <input
              id={`${uid}-notes`}
              name="notes"
              data-field="notes"
              value={values.notes}
              onChange={(event) => update("notes", event.target.value)}
              placeholder="High chair, outdoor table, allergies…"
              maxLength={MAX_NOTES + 50}
              aria-invalid={errors.notes ? true : undefined}
              aria-describedby={describe("notes")}
            />
            {error("notes")}
          </div>
        </div>

        <div className="bk-submit">
          <button type="submit" className="btn btn-primary bk-submit-btn" data-testid="booking-submit">
            Request this table
          </button>
          <p className="note">Demo form: nothing is sent.</p>
        </div>
      </form>
    </div>
  );
}
