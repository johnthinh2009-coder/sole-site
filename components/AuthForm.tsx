"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/lib/content";
import { auth, firstName, useSession } from "@/lib/auth";
import { societyActions, useSocietyCard } from "@/lib/store";
import { noSubscription, useReducedMotion } from "@/components/Reservation";
import { LabelCup } from "@/components/LabelCup";
import { OrderLabel } from "@/components/OrderLabel";

type Mode = "login" | "signup";
type Field = "name" | "email" | "password";
type Errors = Partial<Record<Field | "form", string>>;
/** what the cup is doing: resting, scribbled out after a mistake, or on the way in */
/** what the cup is doing: resting, scribbled out after a mistake, or on the way in */
type CupState = "rest" | "error" | "member" | "success";

/** success: the underline and heart (0–0.9s), the lid presses on (0.5–1.2s), the half turn (from 1.1s), then on */
const TURN_MS = 1100;
const DONE_MS = 2500;

/**
 * Sign in / Create account: the barista writes your name on the cup. The sand cup stands under
 * the spotlight with a white order label on it (NAME, DRINK, ☐ EXTRA SHOT). As you type, the
 * label is written in marker, letter by letter: the first name when creating an account, the
 * part of the email before the @ when signing in. The password is never written: while it is
 * typed the EXTRA SHOT box gets a tick. Success: an underline and a small heart, the lid presses
 * on, the cup makes a half turn, and you go on to /society (or ?next=); a new member also gets a
 * MEMBER sticker. A mistake scribbles the name out, with a plain message. The inputs are real
 * (labels, keyboard, password managers). All auth goes through lib/auth.
 */
export function AuthForm({ mode: initialMode }: { mode: Mode }) {
  const uid = useId();
  const router = useRouter();
  const session = useSession();
  const card = useSocietyCard();
  const reduced = useReducedMotion();
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<CupState>("rest");
  const [scribble, setScribble] = useState(0);
  const [turn, setTurn] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setState("rest");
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
    setState("error");
    setScribble((n) => n + 1);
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
    const first = mode === "signup" && card.stamps === 0;
    if (first) societyActions.stamp("Welcome");
    const next = new URLSearchParams(window.location.search).get("next");
    const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/society/";
    if (reduced) return router.push(target);
    setState(mode === "signup" ? "member" : "success");
    timers.current.push(window.setTimeout(() => setTurn(true), TURN_MS));
    timers.current.push(window.setTimeout(() => router.push(target), DONE_MS));
  };

  if (session && (state === "rest" || state === "error")) {
    return (
      <div className="cupgate" data-testid="login-cup">
        <Cup name={firstName(session.name)} state="rest" scribble={0} turn={false} extraShot={false} />
        <div className="cupgate-body" data-testid="account-panel">
          <h1 className="cupgate-title cond">Hello, {firstName(session.name)}.</h1>
          <p className="cupgate-sub">You&rsquo;re signed in as {session.email}.</p>
          <div className="cupgate-actions">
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
      </div>
    );
  }

  const field = (name: Field, label: string, type: string, autoComplete: string) => (
    <div>
      <label className="field">
        <span>{label}</span>
        <span className="field-line">
          <input
            name={name}
            type={type}
            value={values[name]}
            autoComplete={autoComplete}
            aria-invalid={errors[name] ? true : undefined}
            aria-describedby={errors[name] ? `${uid}-${name}-error` : undefined}
            onChange={(e) => setValues({ ...values, [name]: e.target.value })}
            data-testid={`login-${name}`}
          />
        </span>
      </label>
      {errors[name] && (
        <p id={`${uid}-${name}-error`} className="gate-error" data-testid={`error-${name}`}>
          {errors[name]}
        </p>
      )}
    </div>
  );

  // on the label: the first name (create account) or what comes before the @ (sign in); never the password
  const onLabel = (mode === "signup" ? firstName(values.name.trim()) : values.email.split("@")[0].trim()).slice(0, 14);

  return (
    <div className="cupgate" data-state={state} data-testid="login-cup">
      <Cup name={onLabel} state={state} scribble={scribble} turn={turn} extraShot={values.password.length > 0} />
      <div className="cupgate-body">
        <p className="label">The ŚOLE Society</p>
        <h1 className="cupgate-title cond">{mode === "signup" ? site.auth.signup : site.auth.login}</h1>
        <div className="gate-tabs" role="tablist" aria-label="Sign in or create an account">
          <button type="button" role="tab" aria-selected={mode === "login"} onClick={() => switchMode("login")} data-testid="tab-login">
            Sign in
          </button>
          <button type="button" role="tab" aria-selected={mode === "signup"} onClick={() => switchMode("signup")} data-testid="tab-signup">
            Create account
          </button>
        </div>
        <form className="gate-fields" onSubmit={submit} noValidate data-testid={`${mode}-form`} data-ready={hydrated || undefined}>
          {mode === "signup" && field("name", "Your name", "text", "name")}
          {field("email", "Email", "email", "email")}
          {field("password", "Password", "password", mode === "signup" ? "new-password" : "current-password")}
          {errors.form && (
            <p className="gate-error" role="alert" data-testid="error-form">
              {errors.form}
            </p>
          )}
          <button type="submit" className="btn btn-primary gate-submit" disabled={busy || state === "success" || state === "member"} data-testid={`${mode}-submit`}>
            {mode === "signup" ? "Create account" : "Sign in"}
          </button>
          <p className="note">Demo account: saved in this browser only. Don&rsquo;t reuse a real password.</p>
        </form>
      </div>
    </div>
  );
}

/** The cup and its order label; a new member's cup also gets the MEMBER sticker. */
function Cup({ name, state, scribble, turn, extraShot }: { name: string; state: CupState; scribble: number; turn: boolean; extraShot: boolean }) {
  const won = state === "success" || state === "member";
  return (
    <div className="cupname" aria-hidden="true">
      <LabelCup
        moment={won ? "success" : state === "error" ? "error" : "rest"}
        turn={turn}
        sizes="(max-width: 767px) 44vw, 240px"
        extra={
          state === "member" && (
            <span className="cupname-sticker" data-testid="member-sticker">
              Member
            </span>
          )
        }
      >
        <OrderLabel
          rows={[
            { field: "Name", text: name, testId: "cup-name" },
            { field: "Drink", text: "" },
          ]}
          check={{ label: "Extra shot", on: extraShot }}
          state={won ? "success" : state === "error" ? "error" : "rest"}
          attempt={scribble}
        />
      </LabelCup>
    </div>
  );
}
