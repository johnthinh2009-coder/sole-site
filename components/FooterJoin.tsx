"use client";

import { type FormEvent, useRef, useState } from "react";
import { site } from "@/lib/content";
import { useTilt } from "@/lib/useTilt";

/**
 * The footer's middle: a small Society card (burgundy, brass, eight stamp circles) tilted 4° that leans
 * towards the pointer (8° at most, desktop), a line, and a demo join: an email and a brass Join pill. Nothing
 * is sent; a joined flag is kept in this browser (if storage allows).
 */
export function FooterJoin() {
  const j = site.footer.join;
  const card = useRef<HTMLDivElement>(null);
  useTilt(card, 8);
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return;
    try {
      window.localStorage.setItem("sole.society.joined", "1");
    } catch {
      /* storage blocked: the welcome still shows */
    }
    setDone(true);
  };
  return (
    <div className="ft-join" data-testid="footer-join">
      <div ref={card} className="ft-card" aria-hidden="true">
        <span className="ft-card-t">{j.card}</span>
        <span className="ft-card-dots">
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
      </div>
      <p className="ft-join-line">{j.line}</p>
      {done ? (
        <p className="ft-join-done" role="status" data-testid="footer-join-done">
          {j.done}
        </p>
      ) : (
        <form className="ft-join-form" onSubmit={submit} noValidate>
          <label className="sr-only" htmlFor="ft-join-email">
            {j.label}
          </label>
          <input id="ft-join-email" type="email" required placeholder={j.placeholder} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" data-testid="footer-join-email" />
          <button type="submit" className="ft-join-btn" data-testid="footer-join-submit">
            {j.button}
          </button>
        </form>
      )}
    </div>
  );
}
