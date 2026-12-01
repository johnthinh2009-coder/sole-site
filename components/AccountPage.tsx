"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { auth, firstName, useSession } from "@/lib/auth";
import { formatTime, shortDate } from "@/lib/booking";
import { useBookings, useEnquiries } from "@/lib/store";
import { Button } from "@/components/Button";

/**
 * /account: edit the profile (name, email, phone, birthday) and see "My
 * bookings": table requests and function / catering quote requests made on
 * this device. Demo only: everything stays in this browser.
 */
export function AccountPage() {
  const session = useSession();
  const bookings = useBookings();
  const enquiries = useEnquiries();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  if (!session) {
    return (
      <div className="acct-signed-out" data-testid="account-signed-out">
        <h1 className="page-title">Your account</h1>
        <p className="page-sub">Sign in to edit your profile and see your bookings.</p>
        <Button className="acct-signin" href="/login/">
          Sign in
        </Button>
      </div>
    );
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const result = await auth.updateProfile({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      birthday: String(data.get("birthday") ?? ""),
    });
    setSaved(result.ok);
    setError(result.ok ? "" : result.error);
  };

  const rows = [
    ...bookings.map((b) => ({
      reference: b.reference,
      createdAt: b.createdAt,
      kind: "Table",
      what: `Table for ${b.guests} on ${shortDate(b.date)} at ${formatTime(b.time)}`,
    })),
    ...enquiries.map((e) => ({
      reference: e.reference,
      createdAt: e.createdAt,
      kind: e.kind === "function" ? "Function quote" : "Catering quote",
      what: `${e.summary}, ${shortDate(e.date)} at ${formatTime(e.time)}`,
    })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <h1 className="page-title">Hello, {firstName(session.name)}.</h1>
      <div className="acct-grid">
        <section aria-labelledby="profile-title">
          <h2 id="profile-title" className="acct-h2">
            Profile
          </h2>
          <form className="acct-form" onSubmit={submit} onChange={() => setSaved(false)} data-testid="profile-form">
            <label className="field">
              <span>Name</span>
              <input name="name" defaultValue={session.name} autoComplete="name" required />
            </label>
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" defaultValue={session.email} autoComplete="email" required />
            </label>
            <label className="field">
              <span>Phone</span>
              <input name="phone" type="tel" inputMode="tel" defaultValue={session.phone ?? ""} autoComplete="tel" />
            </label>
            <label className="field">
              <span>Birthday</span>
              <input name="birthday" type="date" defaultValue={session.birthday ?? ""} autoComplete="bday" />
            </label>
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
            <div className="acct-save">
              <Button type="submit" data-testid="profile-save">
                Save
              </Button>
              <p aria-live="polite" className="note" data-testid="profile-saved">
                {saved ? "Saved." : ""}
              </p>
            </div>
            <p className="note">Demo account: saved in this browser only.</p>
          </form>
        </section>

        <section id="bookings" aria-labelledby="bookings-title" data-testid="my-bookings">
          <h2 id="bookings-title" className="acct-h2">
            My bookings
          </h2>
          {rows.length === 0 ? (
            <p className="acct-empty">
              Nothing yet. <Link href="/book/" className="text-link">Book a table</Link> or ask about a{" "}
              <Link href="/book/?type=function" className="text-link">function</Link>.
            </p>
          ) : (
            <ul className="acct-list">
              {rows.map((row) => (
                <li key={row.reference} data-testid="my-booking">
                  <span>
                    <span className="acct-kind">{row.kind}</span>
                    <span className="acct-what">{row.what}</span>
                  </span>
                  <span className="acct-ref">{row.reference}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="note acct-note">Requests made on this device. Nothing was sent to the café.</p>
        </section>
      </div>
    </>
  );
}
