"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { business, crew, hasDemoContent, site } from "@/lib/content";
import { daysOf, openState } from "@/lib/hours";
import { DEMO_NOTE_ID, Demo } from "@/components/Demo";
import { Picture } from "@/components/Picture";
import { Spotlight } from "@/components/graphic/Spotlight";

const noSubscription = () => () => {};
const reducedMotion = {
  subscribe: (listener: () => void) => {
    const list = window.matchMedia("(prefers-reduced-motion: reduce)");
    list.addEventListener("change", listener);
    return () => list.removeEventListener("change", listener);
  },
  get: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
};

/** "28 NOV 2026 · 10:15" */
const stamp = (now: Date) =>
  `${now.getDate()} ${now.toLocaleDateString("en-AU", { month: "short" }).toUpperCase()} ${now.getFullYear()} · ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

/** a barcode: bar widths from the order number, so it never changes between visits */
function Barcode({ code }: { code: string }) {
  const bars: Array<[number, number]> = [];
  let x = 0;
  for (const char of `*${code}*`) {
    const n = char.charCodeAt(0);
    for (let k = 0; k < 4; k++) {
      const w = 1 + ((n >> k) & 1) + ((n >> (k + 2)) & 1);
      bars.push([x, w]);
      x += w + 1 + ((n >> (k + 1)) & 1);
    }
  }
  return (
    <svg className="rc-barcode-bars" viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" aria-hidden="true">
      {bars.map(([bx, w]) => (
        <rect key={bx} x={bx} y="0" width={w} height="40" />
      ))}
    </svg>
  );
}

/**
 * The receipt: the end of the day, printed. An ivory thermal-paper strip, torn zig-zag top and
 * bottom, on the dark stage under a soft light. In ŚOLE's condensed type at the head and a
 * monospace receipt face below: the order number and the time now, the pages as line items with
 * dotted leaders (a sand highlighter swipes behind one on hover), the hours with today in bold and
 * whether it is open now, Instagram, the total (a little European charm ×1, a lot of soul ×1),
 * thank you, and a barcode that takes you back to the top. It prints out of a dark slot as it
 * comes into view, line by line, once per page view. Two of the cup crew peek round its edges.
 */
function Receipt() {
  const ref = useRef<HTMLDivElement>(null);
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const reduced = useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, () => false);
  const [printed, setPrinted] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPrinted(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const rows = business.hours.value;
  const state = now ? openState(rows, now) : null;
  const r = site.footer.receipt;
  const [first, second] = r.total;
  let line = 0;
  const L = () => ({ ["--l" as string]: line++ });

  return (
    <div ref={ref} className="rc-wrap" data-print={reduced || !hydrated ? undefined : printed ? "go" : "wait"} data-testid="receipt-wrap">
      <span className="rc-slot" aria-hidden="true" />
      <span className="rc-peek rc-peek--l" aria-hidden="true">
        <Picture image={crew("burgundy", "peek")} sizes="90px" alt="" />
      </span>
      <span className="rc-peek rc-peek--r" aria-hidden="true">
        <Picture image={crew("sand", "peek")} sizes="90px" alt="" />
      </span>
      <div className="rc" data-testid="receipt">
        <p className="rc-head" style={L()}>
          ŚOLE · {site.footer.tagline}
        </p>
        <p className="rc-sub" style={L()}>
          {site.visit.title}
        </p>
        <p className="rc-row" style={L()}>
          <span>{r.order}</span>
          <span data-testid="receipt-time">{now ? stamp(now) : " "}</span>
        </p>
        <hr className="rc-rule" style={L()} />
        <nav aria-label="Explore">
          <ul className="rc-items">
            {r.items.map((item) => (
              <li key={item.href} style={L()}>
                <Link href={item.href} className="rc-item" data-testid={item.href === "/book/?type=function" ? "footer-functions" : undefined}>
                  <span className="rc-label">{item.label}</span>
                  <span className="rc-dots" aria-hidden="true" />
                  {item.note && <span className="rc-note">{item.note}</span>}
                  <span className="rc-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
            <li style={L()} className="rc-pair">
              <Link href="/about/" className="rc-item">
                <span className="rc-label">{r.aboutVisit[0]}</span>
              </Link>
              <span className="rc-mid" aria-hidden="true">
                ·
              </span>
              <Link href="/visit/" className="rc-item rc-item--grow">
                <span className="rc-label">{r.aboutVisit[1]}</span>
                <span className="rc-dots" aria-hidden="true" />
                <span className="rc-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          </ul>
        </nav>
        <hr className="rc-rule" style={L()} />
        <p className="rc-row rc-strong" style={L()}>
          <span>Hours</span>
          <span data-testid="receipt-status" data-open={state?.open || undefined}>
            {state ? (state.open ? "● Open now" : "○ Closed now") : " "}
          </span>
        </p>
        {rows.map((row) => (
          <p key={row.days} className="rc-row" style={L()} data-today={(state && daysOf(row.days).includes(state.today)) || undefined}>
            <span>{row.days}</span>
            <Demo demo={business.hours.demo}>
              {row.open} – {row.close}
            </Demo>
          </p>
        ))}
        <p className="rc-row" style={L()}>
          <span>Follow</span>
          <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="rc-link">
            {business.instagramHandle}
            <span className="sr-only"> on Instagram (opens in a new tab)</span>
          </a>
        </p>
        <hr className="rc-rule" style={L()} />
        <p className="rc-row rc-strong" style={L()}>
          <span>Total</span>
          <span />
        </p>
        <p className="rc-row" style={L()}>
          <span>{first}</span>
          <span>×1</span>
        </p>
        <p className="rc-row" style={L()}>
          <span>{second}</span>
          <span>×1</span>
        </p>
        <p className="rc-thanks" style={L()}>
          {r.thanks}
        </p>
        <button type="button" className="rc-barcode" style={L()} onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })} data-testid="back-to-top">
          <Barcode code="SOLE-0001" />
          <span className="rc-barcode-label">Back to top ↑</span>
        </button>
        <p className="rc-small" style={L()}>
          {r.family}
        </p>
        {hasDemoContent && (
          <p className="rc-small" style={L()} data-testid="footer-demo-note">
            {r.demo}
          </p>
        )}
      </div>
    </div>
  );
}

/** The footer on every page: the receipt, centred on the dark stage. */
export function Footer() {
  const pathname = usePathname();
  return (
    <Spotlight as="footer" className="footer" data-testid="footer" pool={false}>
      {/* a new page view prints a new receipt */}
      <Receipt key={pathname} />
      <p id={DEMO_NOTE_ID} className="sr-only">
        Sample information
      </p>
    </Spotlight>
  );
}
