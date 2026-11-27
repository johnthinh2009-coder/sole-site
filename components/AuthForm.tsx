"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/lib/content";
import { auth, firstName, useSession } from "@/lib/auth";
import { societyActions, useSocietyCard } from "@/lib/store";
import { STAMPS_FOR_REWARD } from "@/lib/society";
import { Seal } from "@/components/SocietyCard";

type Mode = "login" | "signup";
type Field = "name" | "email" | "password";
type Errors = Partial<Record<Field | "form", string>>;
/** what the Society card beside the form is doing */
type CardState = "rest" | "tilt" | "signup" | "sealed" | "shake";

const noSubscription = () => () => {};
const reducedMotion = {
  subscribe: (listener: () => void) => {
    const list = window.matchMedia("(prefers-reduced-motion: reduce)");
    list.addEventListener("change", listener);
    return () => list.removeEventListener("change", listener);
  },
  get: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
};

/**
 * Sign in / Create account, with a ŚOLE Society card beside the form. The card
 * tilts a little while you type; a successful sign-in presses a gold Ś seal
 * onto it and you go on to /society. A wrong password gives it a small shake
 * (the message is plain text, no red boxes). All auth goes through lib/auth.
 */
export function AuthForm({ mode: initialMode }: { mode: Mode }) {
  const uid = useId();
  const router = useRouter();
  const session = useSession();
  const card = useSocietyCard();
  const reduced = useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, () => false);
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const [done, setDone] = useState(false);
  const [shake, setShake] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  // the card follows the form
  const state: CardState = done ? "sealed" : shake ? "shake" : typing ? "tilt" : mode === "signup" ? "signup" : "rest";

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    window.history.replaceState(null, "", next === "signup" ? "/signup/" : "/login/");
  };

  const validate = (): Errors => {
    const next: Errors = {};
    if (mode === "signup" && values.name.trim().length < 2) next.name = "Please tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) next.email = "Enter a valid email address.";
    if (values.password.length < 8) next.password = "Use at least 8 characters.";
    return next;
  };

  const fail = (found: Errors) => {
    setErrors(found);
    setShake((n) => n + 1);
    timers.current.push(window.setTimeout(() => setShake(0), 480));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate();
    if (Object.keys(found).length > 0) return fail(found);
    setBusy(true);
    const result = mode === "signup" ? await auth.signUp(values.name, values.email, values.password) : await auth.signIn(values.email, values.password);
    setBusy(false);
    if (!result.ok) return fail({ form: result.error });
    setErrors({});
    // a new member's first stamp is on us
    if (mode === "signup" && card.stamps === 0) societyActions.stamp("Welcome");
    // the gold seal presses onto the card, then on to the Society
    setDone(true);
    timers.current.push(window.setTimeout(() => router.push("/society/"), reduced ? 0 : 1500));
  };

  if (session && !done) {
    return (
      <div className="login-grid">
        <div className="login-form" data-testid="account-panel">
          <h1 className="page-title">Hello, {firstName(session.name)}.</h1>
          <p className="page-sub">You&rsquo;re signed in as {session.email}.</p>
          <div className="login-actions">
            <Link href="/society/" className="btn btn-primary">
              Your Society card
            </Link>
            <Link href="/account/" className="btn btn-ghost">
              Your account
            </Link>
            <button type="button" className="btn btn-ghost" onClick={() => void auth.signOut()} data-testid="log-out">
              Sign out
            </button>
          </div>
        </div>
        <PreviewCard state="rest" stamps={card.stamps} name={session.name} />
      </div>
    );
  }

  const field = (name: Field, label: string, type: string, autoComplete: string) => (
    <div>
      <label className="field">
        <span>{label}</span>
        <input
          name={name}
          type={type}
          value={values[name]}
          autoComplete={autoComplete}
          aria-invalid={errors[name] ? true : undefined}
          aria-describedby={errors[name] ? `${uid}-${name}-error` : undefined}
          onChange={(e) => setValues({ ...values, [name]: e.target.value })}
          onFocus={() => setTyping(true)}
          onBlur={() => setTyping(false)}
          data-testid={`login-${name}`}
        />
      </label>
      {errors[name] && (
        <p id={`${uid}-${name}-error`} className="login-error" data-testid={`error-${name}`}>
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <div className="login-grid">
      <div className="login-form">
        <h1 className="page-title">{mode === "signup" ? site.auth.signup : site.auth.login}</h1>
        <div className="login-tabs" role="tablist" aria-label="Sign in or create an account">
          <button type="button" role="tab" aria-selected={mode === "login"} onClick={() => switchMode("login")} data-testid="tab-login">
            Sign in
          </button>
          <button type="button" role="tab" aria-selected={mode === "signup"} onClick={() => switchMode("signup")} data-testid="tab-signup">
            Create account
          </button>
        </div>
        <form className="login-fields" onSubmit={submit} noValidate data-testid={`${mode}-form`} data-ready={hydrated || undefined}>
          {mode === "signup" && field("name", "Your name", "text", "name")}
          {field("email", "Email", "email", "email")}
          {field("password", "Password", "password", mode === "signup" ? "new-password" : "current-password")}
          {errors.form && (
            <p className="login-error" role="alert" data-testid="error-form">
              {errors.form}
            </p>
          )}
          <button type="submit" className="btn btn-primary login-submit" disabled={busy || done} data-testid={`${mode}-submit`}>
            {mode === "signup" ? "Create account" : "Sign in"}
          </button>
          <p className="note">Demo account: saved in this browser only. Don&rsquo;t reuse a real password.</p>
        </form>
      </div>
      <PreviewCard state={state} shakeKey={shake} stamps={done ? Math.max(1, card.stamps) : mode === "signup" ? 0 : card.stamps} name={values.name} />
    </div>
  );
}

/** The Society card on the burgundy wall, in a lit arch: it tilts, shakes, and takes the seal. */
function PreviewCard({ state, stamps, name, shakeKey = 0 }: { state: CardState; stamps: number; name: string; shakeKey?: number }) {
  const shown = Math.min(STAMPS_FOR_REWARD, stamps);
  return (
    <div className="login-wall arch arch--lit on-dark" aria-hidden="true">
      <div key={shakeKey} className="lcard frame" data-state={state} data-testid="login-card">
        <span className="mark mark-wordmark lcard-mark" />
        <p className="caps caps--gold">The Society</p>
        <ol className="lcard-spots">
          {Array.from({ length: STAMPS_FOR_REWARD }, (_, i) => (
            <li key={i} className="soc-spot" data-filled={i < shown}>
              {i < shown && <Seal tilt={((i * 5) % 9) - 4} pressing={state === "sealed" && i === shown - 1} testId={state === "sealed" && i === shown - 1 ? "login-seal" : undefined} />}
            </li>
          ))}
        </ol>
        <p className="lcard-name">{name.trim() || "Your name"}</p>
      </div>
    </div>
  );
}
