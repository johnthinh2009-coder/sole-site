"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/lib/content";
import { auth, firstName, useSession } from "@/lib/auth";
import { societyActions, useSocietyCard } from "@/lib/store";
import { noSubscription, useReducedMotion } from "@/components/Reservation";

type Mode = "login" | "signup";
type Field = "name" | "email" | "password";
type Errors = Partial<Record<Field | "form", string>>;
/** what the arch is doing: resting, flickering at a mistake, or lighting up on the way in */
type ArchState = "rest" | "error" | "success";

/** how long the light takes to run round the arch, then for the arch to open up */
const RUN_MS = 700;
const OPEN_MS = 650;

/**
 * Sign in / Create account, "through the arch": one tall arch in the burgundy
 * wall, lit along its edge, with the form inside it on ivory. On success the
 * light runs once round the arch, the arch opens up to fill the screen and you
 * go on to /society. A mistake makes the light flicker dim twice, with a plain
 * message (no red boxes). All auth goes through lib/auth.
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
  const [state, setState] = useState<ArchState>("rest");
  const [flicker, setFlicker] = useState(0);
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
    setFlicker((n) => n + 1);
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
    setState("success");
    timers.current.push(window.setTimeout(() => router.push("/society/"), reduced ? 0 : RUN_MS + OPEN_MS));
  };

  if (session && state !== "success") {
    return (
      <Arch state="rest">
        <div className="gate-body" data-testid="account-panel">
          <h1 className="gate-title">Hello, {firstName(session.name)}.</h1>
          <p className="gate-sub">You&rsquo;re signed in as {session.email}.</p>
          <div className="gate-actions">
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
      </Arch>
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
          data-testid={`login-${name}`}
        />
      </label>
      {errors[name] && (
        <p id={`${uid}-${name}-error`} className="gate-error" data-testid={`error-${name}`}>
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <Arch state={state} flicker={flicker}>
      <div className="gate-body">
        <p className="caps caps--gold">The ŚOLE Society</p>
        <h1 className="gate-title">{mode === "signup" ? site.auth.signup : site.auth.login}</h1>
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
          <button type="submit" className="btn btn-primary gate-submit" disabled={busy || state === "success"} data-testid={`${mode}-submit`}>
            {mode === "signup" ? "Create account" : "Sign in"}
          </button>
          <p className="note">Demo account: saved in this browser only. Don&rsquo;t reuse a real password.</p>
        </form>
      </div>
    </Arch>
  );
}

/**
 * The arch: an opening in the wall, rounded at the top, with a thin warm LED
 * line along its edge (an SVG path the size of the arch, so the light can run
 * along it). On success it opens up to fill the screen.
 */
function Arch({ state, flicker = 0, children }: { state: ArchState; flicker?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0, fill: 4 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // sizes are read when the arch resizes, never in an animation
    const observer = new ResizeObserver(([entry]) => {
      const w = entry.borderBoxSize[0]?.inlineSize ?? el.offsetWidth;
      const h = entry.borderBoxSize[0]?.blockSize ?? el.offsetHeight;
      const fill = Math.max(window.innerWidth / w, window.innerHeight / h) * 2.2;
      setBox({ w: Math.round(w), h: Math.round(h), fill });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const { w, h } = box;
  const r = w / 2;
  const edge = w && h ? `M1 ${h} L1 ${r} A ${r - 1} ${r - 1} 0 0 1 ${w - 1} ${r} L${w - 1} ${h}` : "";
  return (
    <div className="gate-wall">
      <div ref={ref} className="gate" data-state={state} data-testid="login-arch" style={{ ["--fill" as string]: box.fill.toFixed(2) }}>
        <div className="gate-inner">{children}</div>
        {edge && (
          <svg className="gate-led" viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
            <path key={flicker} className="gate-led-line" d={edge} pathLength={1} data-flicker={state === "error" || undefined} />
            {state === "success" && <path className="gate-led-run" d={edge} pathLength={1} />}
          </svg>
        )}
      </div>
    </div>
  );
}
