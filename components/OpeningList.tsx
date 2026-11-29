"use client";

import { type FormEvent, useId, useState, useSyncExternalStore } from "react";
import { opening } from "@/lib/content";
import { bookings } from "@/lib/store";
import { CardHead, InkField, SealedLetter, noSubscription } from "@/components/Reservation";
import { Button } from "@/components/Button";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * While ŚOLE is not open yet (status "opening-soon"), /book is the opening
 * list: a name and an email on the same reservation card. Kept in this
 * browser only.
 */
export function OpeningList() {
  const uid = useId();
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [done, setDone] = useState<{ name: string } | null>(null);
  const copy = opening.list;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found: typeof errors = {};
    if (name.trim().length < 2) found.name = "Please tell us your name.";
    if (!EMAIL.test(email.trim())) found.email = "Enter a valid email address.";
    setErrors(found);
    if (found.name || found.email) return;
    bookings.joinList({ name: name.trim(), email: email.trim() });
    setDone({ name: name.trim() });
  };

  if (done) {
    return (
      <SealedLetter label={copy.title} lines={[done.name]} flap={[]} message={copy.thanks} testId="list-sent">
        <p className="note rv-demo">Demo only: kept in your browser, not sent to the café.</p>
      </SealedLetter>
    );
  }
  return (
    <form className="rv-form" onSubmit={submit} noValidate data-testid="list-form" data-ready={hydrated || undefined}>
      <CardHead label="The opening list" title={copy.title} sub={copy.sub} />
      <div className="rv-lines">
        <InkField id={`${uid}-name`} field="name" label="Name" value={name} onChange={setName} error={errors.name} autoComplete="name" />
        <InkField id={`${uid}-email`} field="email" label="Email" value={email} onChange={setEmail} error={errors.email} type="email" autoComplete="email" />
      </div>
      <div className="rv-submit">
        <Button type="submit">
          {copy.submit}
        </Button>
        <p className="note">Demo form: nothing is sent.</p>
      </div>
    </form>
  );
}
