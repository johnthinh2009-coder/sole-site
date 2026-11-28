"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { clipImages, site } from "@/lib/content";
import { auth, firstName, useSession } from "@/lib/auth";
import { societyActions, useSocietyCard } from "@/lib/store";
import { noSubscription, useReducedMotion } from "@/components/Reservation";
import { Picture } from "@/components/Picture";

type Mode = "login" | "signup";
type Field = "name" | "email" | "password";
type Errors = Partial<Record<Field | "form", string>>;
/** what the cup is doing: resting, scribbled out after a mistake, or on the way in */
type CupState = "rest" | "error" | "member" | "success";

/** a sign-in writes the name and pops the lid; a new member also gets the sticker and the punch card */
const SIGNIN_MS = 1300;
const MEMBER_MS = 2000;

/**
 * Sign in / Create account, "your name on the cup": the sand cup large, the
 * form in a centred column under it. Creating an account, the first name is
 * written on the cup in barista marker as it is typed (never the email or the
 * password). Signing in, the cup says ŚOLE until it works, then the member's
 * name writes on, the lid pops and you go on to /society (or ?next=). A mistake
 * scribbles over the name, with a plain message. A new account gets a MEMBER
 * sticker slapped on, then the punch card with its first hole. All auth goes
 * through lib/auth.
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
    timers.current.push(window.setTimeout(() => router.push(target), mode === "signup" ? MEMBER_MS : SIGNIN_MS));
  };

  if (session && (state === "rest" || state === "error")) {
    return (
      <div className="cupgate" data-testid="login-cup">
        <Cup name={firstName(session.name)} state="rest" scribble={0} />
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

  // on the cup: the first name as it is typed (create account); signing in, just the cup's own ŚOLE until it works, then the member's name
  const typed = firstName(values.name.trim()).slice(0, 12);
  const onCup = mode === "signup" ? typed : state === "success" && session ? firstName(session.name).slice(0, 12) : "";

  return (
    <div className="cupgate" data-state={state} data-testid="login-cup">
      <Cup name={onCup} state={state} scribble={scribble} />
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

/**
 * The sand cup with a name written across it in barista marker, slightly
 * curved to the cup. New letters draw in stroke by stroke. The lid is the same
 * photo, clipped, so it can pop on success.
 */
function Cup({ name, state, scribble }: { name: string; state: CupState; scribble: number }) {
  const cup = clipImages.cups.sand;
  const letters = [...name];
  return (
    <div className="cupname" data-state={state} aria-hidden="true">
      <div className="cupname-cup" style={{ ["--ar" as string]: `${cup.width / cup.height}` }}>
        <Picture image={cup} sizes="(max-width: 767px) 44vw, 220px" alt="" eager className="cupname-body" />
        <Picture image={cup} sizes="(max-width: 767px) 44vw, 220px" alt="" eager className="cupname-lid" />
        <svg className="cupname-ink" viewBox="0 0 200 100" data-testid="cup-name">
          <path id="cup-curve" d="M14 58 Q100 76 186 58" fill="none" />
          <text textAnchor="middle" fontSize={letters.length > 8 ? 26 : 32}>
            <textPath href="#cup-curve" startOffset="50%">
              {letters.map((letter, i) => (
                <tspan key={`${i}-${letter}`} className="cupname-letter">
                  {letter}
                </tspan>
              ))}
            </textPath>
          </text>
          {state === "error" && <path key={scribble} className="cupname-scribble" d="M30 70 L60 44 L78 74 L102 42 L120 76 L146 44 L168 72" pathLength={1} data-testid="cup-scribble" />}
        </svg>
        {state === "member" && (
          <span className="cupname-sticker" data-testid="member-sticker">
            Member
          </span>
        )}
      </div>
      {state === "member" && (
        <div className="cupname-card" data-testid="welcome-card">
          <span className="cupname-card-title">The ŚOLE Society</span>
          <span className="cupname-holes">
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} className="cupname-hole" data-punched={i === 0 || undefined} />
            ))}
          </span>
        </div>
      )}
    </div>
  );
}
