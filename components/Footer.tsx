"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { business, hasDemoContent, site } from "@/lib/content";
import { adelaideNow, daysOf, openState } from "@/lib/hours";
import { DEMO_NOTE_ID, Demo } from "@/components/Demo";
import { IconInstagram } from "@/components/Icons";
import { RoundMark } from "@/components/graphic/RoundMark";

const reducedMotion = {
  subscribe: (listener: () => void) => {
    const list = window.matchMedia("(prefers-reduced-motion: reduce)");
    list.addEventListener("change", listener);
    return () => list.removeEventListener("change", listener);
  },
  get: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
};

/**
 * The footer on every page: quiet and minimal, on deep burgundy under a brass hairline.
 * A row of four: the ŚOLE mark and the motto; Explore; Visit (with the open/closed line in
 * Adelaide time); Follow. Under a hairline, the small print and back to top, then the demo note.
 * Phones: the mark on top, Explore and Visit side by side, Follow, then the small print stacked.
 */
export function Footer() {
  const reduced = useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, () => false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(adelaideNow());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 60_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const f = site.footer;
  const rows = business.hours.value;
  const state = now ? openState(rows, now) : null;
  const status = state ? (state.open ? `Open now · until ${state.until}` : `Closed now · opens ${state.opens?.time ?? ""}${state.opens?.when ? ` ${state.opens.when}` : ""}`) : " ";

  const toTop = () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });

  return (
    <footer className="ft" data-testid="footer">
      <div className="ft-in">
        <div className="ft-top">
          <div className="ft-brand">
            <Link href="/" className="ft-logo" aria-label={`${business.fullName}: home`}>
              <RoundMark className="ft-logo-mark" size={52} compact />
              <span className="mark mark-wordmark ft-logo-word" />
            </Link>
            <p className="ft-motto">
              {/* one sentence a line */}
              {f.motto.split(/(?<=\.) /).map((line, i) => (
                <span key={line}>
                  {i > 0 && " "}
                  {line}
                </span>
              ))}
            </p>
          </div>

          <nav className="ft-col ft-explore" aria-label="Explore">
            <h2 className="ft-h">Explore</h2>
            <ul className="ft-list">
              {f.explore.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="ft-link" data-testid={item.href === "/book/?type=function" ? "footer-functions" : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <section className="ft-col ft-visit" aria-labelledby="ft-visit" data-testid="footer-visit">
            <h2 id="ft-visit" className="ft-h">
              Visit
            </h2>
            <p>{site.visit.title}</p>
            <ul className="ft-hours">
              {rows.map((row) => (
                <li key={row.days} data-today={(state && daysOf(row.days).includes(state.today)) || undefined}>
                  <span>{row.days}</span>{" "}
                  <Demo demo={business.hours.demo}>
                    {row.open} – {row.close}
                  </Demo>
                </li>
              ))}
            </ul>
            <p className="ft-status" data-open={state?.open || undefined} data-testid="footer-status">
              {status}
            </p>
          </section>

          <section className="ft-col ft-follow" aria-labelledby="ft-follow">
            <h2 id="ft-follow" className="ft-h">
              Follow
            </h2>
            <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="ft-link ft-handle">
              <IconInstagram size={18} />
              <span>{business.instagramHandle}</span>
              <span className="sr-only"> on Instagram (opens in a new tab)</span>
            </a>
          </section>
        </div>

        <div className="ft-bottom">
          <p className="ft-small">
            © {now?.getFullYear() ?? 2026} {f.copyright}
            {f.legal.map((l) => (
              <span key={l}> · {l}</span>
            ))}
          </p>
          <button type="button" className="ft-link ft-totop" onClick={toTop} data-testid="back-to-top">
            {f.backToTop}
          </button>
        </div>
        {hasDemoContent && (
          <p className="ft-demo" data-testid="footer-demo-note">
            {f.demo}
          </p>
        )}
      </div>
      <p id={DEMO_NOTE_ID} className="sr-only">
        Sample information
      </p>
    </footer>
  );
}
