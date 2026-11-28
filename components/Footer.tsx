"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { type CrewWho, business, crew, crewSign, hasDemoContent, site } from "@/lib/content";
import { adelaideNow, daysOf, openState } from "@/lib/hours";
import { DEMO_NOTE_ID, Demo } from "@/components/Demo";
import { IconInstagram } from "@/components/Icons";
import { Picture } from "@/components/Picture";
import { Handwriting } from "@/components/Handwriting";

const noSubscription = () => () => {};
const reducedMotion = {
  subscribe: (listener: () => void) => {
    const list = window.matchMedia("(prefers-reduced-motion: reduce)");
    list.addEventListener("change", listener);
    return () => list.removeEventListener("change", listener);
  },
  get: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
};

/** a cup on the counter: standing, or sitting on the edge with its legs swinging over the front */
function Cup({ who, sit, lean, near, i }: { who: CrewWho; sit?: boolean; lean: "l" | "r"; near: string; i: number }) {
  const sizes = "(max-width: 767px) 72px, 140px";
  return (
    <span className={`bar-cup ${sit ? "bar-cup--sit" : ""}`.trim()} data-lean={lean} data-near={near} style={{ ["--i" as string]: i }} aria-hidden="true">
      <span className="bar-cup-fig">
        {sit ? (
          <>
            <Picture image={crew(who, "walk-a")} sizes={sizes} alt="" className="bar-cup-img bar-swing-a" />
            <Picture image={crew(who, "walk-b")} sizes={sizes} alt="" className="bar-cup-img bar-swing-b" />
          </>
        ) : (
          <Picture image={crew(who, "stand")} sizes={sizes} alt="" className="bar-cup-img" />
        )}
      </span>
    </span>
  );
}

/** a small lamp hanging over the bar */
const Pendant = ({ i }: { i: number }) => (
  <svg className="bar-lamp" style={{ ["--i" as string]: i }} viewBox="0 0 60 120" aria-hidden="true">
    <path className="bar-lamp-cord" d="M30 0V64" />
    <path className="bar-lamp-shade" d="M14 92Q14 66 30 64Q46 66 46 92Z" />
    <path className="bar-lamp-rib" d="M22 91Q22 70 30 66M38 91Q38 70 30 66M30 66V92" />
    <ellipse className="bar-lamp-bulb" cx="30" cy="93" rx="9" ry="3" />
  </svg>
);

/**
 * The footer on every page: a bar counter, edge to edge. Up top the back wall, three pendant lamps
 * swaying a touch over it. On the counter, four menu boards standing in a row (Visit, with the
 * open/closed line in Adelaide time; Explore; Follow; Family) and the cup crew in front of the
 * gaps between them, some sitting on the edge with their legs swinging over the front; hovering a
 * board's link turns the cup beside it towards it. The far-right cup holds a little sign in its
 * hand: a click makes it hop once and takes you back to the top. The counter: a marble top, a
 * walnut front with slats and a brass foot rail. Under it, the floor, with just the small print.
 * It comes in once as it scrolls into view: the counter wipes in, the boards pop up onto it, the
 * cups hop on. Reduced motion: all simply in place.
 */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const reduced = useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, () => false);
  const [shown, setShown] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [hop, setHop] = useState(0);

  useEffect(() => {
    const tick = () => setNow(adelaideNow());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 60_000);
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
        setShown(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const bar = site.footer.bar;
  const rows = business.hours.value;
  const state = now ? openState(rows, now) : null;
  const status = state ? (state.open ? `● Open now · until ${state.until}` : `○ Closed now · opens ${state.opens?.time ?? ""}${state.opens?.when ? ` ${state.opens.when}` : ""}`) : " ";

  // the cup jumps once, then up we go
  const toTop = () => {
    setHop((n) => n + 1);
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }), reduced ? 0 : 420);
  };

  return (
    <footer ref={ref} className="bar" data-testid="footer" data-enter={reduced || !hydrated ? undefined : shown ? "go" : "wait"}>
      {/* the back wall and its lamps */}
      <div className="bar-wall" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="bar-pool" style={{ ["--i" as string]: i }} />
        ))}
        {[0, 1, 2].map((i) => (
          <Pendant key={i} i={i} />
        ))}
      </div>

      {/* on the counter: the boards, and the crew between them */}
      <div className="bar-top">
        <div className="bar-row">
          <Cup who="sand" sit lean="r" near="visit" i={0} />
          <section className="bar-board bar-board--visit" aria-labelledby="bar-visit" style={{ ["--b" as string]: 0 }} data-testid="footer-visit">
            <h2 id="bar-visit" className="bar-h">
              Visit
            </h2>
            <p>{site.visit.title}</p>
            <p className="bar-status" data-open={state?.open || undefined} data-testid="footer-status">
              {status}
            </p>
            <ul className="bar-hours">
              {rows.map((row) => (
                <li key={row.days} data-today={(state && daysOf(row.days).includes(state.today)) || undefined}>
                  <span>{row.days}</span>{" "}
                  <Demo demo={business.hours.demo}>
                    {row.open} – {row.close}
                  </Demo>
                </li>
              ))}
            </ul>
          </section>
          <Cup who="burgundy" lean="r" near="explore" i={1} />
          <nav className="bar-board bar-board--explore" aria-label="Explore" style={{ ["--b" as string]: 1 }}>
            <h2 className="bar-h">Explore</h2>
            <ul className="bar-links">
              {bar.explore.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="bar-link" data-testid={item.href === "/book/?type=function" ? "footer-functions" : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Cup who="spritz" sit lean="r" near="follow" i={2} />
          <section className="bar-board bar-board--follow" aria-labelledby="bar-follow" style={{ ["--b" as string]: 2 }}>
            <h2 id="bar-follow" className="bar-h">
              Follow
            </h2>
            <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="bar-link bar-handle">
              <IconInstagram size={18} />
              {/* it may break at its dots, never inside a word */}
              <span>
                {business.instagramHandle.split(".").map((part, i, all) => (
                  <span key={part}>
                    {part}
                    {i < all.length - 1 && (
                      <>
                        .<wbr />
                      </>
                    )}
                  </span>
                ))}
              </span>
              <span className="sr-only"> on Instagram (opens in a new tab)</span>
            </a>
          </section>
          <Cup who="charcoal" lean="r" near="family" i={3} />
          <section className="bar-board bar-board--family" aria-labelledby="bar-family" style={{ ["--b" as string]: 3 }}>
            <h2 id="bar-family" className="bar-h">
              Family
            </h2>
            <ul className="bar-family">
              {bar.family.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </section>
          <Cup who="terracotta" sit lean="l" near="family" i={4} />
          {/* the far-right cup: its sign takes you back to the top */}
          <button type="button" className="bar-cup bar-cup--top" data-hop={hop > 0 || undefined} onClick={toTop} style={{ ["--i" as string]: 5 }} data-testid="back-to-top">
            {/* a new key each click: the hop plays again */}
            <span key={hop} className="bar-cup-fig" aria-hidden="true">
              <Picture image={crew("burgundy", "stand")} sizes="(max-width: 767px) 72px, 140px" alt="" className="bar-cup-img" />
              {/* the sign is held: its handle in the cup's left hand, so it hops with the cup */}
              <span className="bar-sign">
                <Picture image={crewSign} sizes="(max-width: 767px) 80px, 160px" alt="" />
                <Handwriting text={bar.backToTop} className="bar-sign-text" />
              </span>
            </span>
            <span className="sr-only">Back to top</span>
          </button>
        </div>
      </div>

      {/* the counter: a marble top, a walnut front with slats, a brass foot rail */}
      <div className="bar-counter" aria-hidden="true">
        <span className="bar-marble" />
        <span className="bar-front" />
        <span className="bar-rail" />
      </div>

      {/* the floor: just the small print; the footer ends here */}
      <div className="bar-floor">
        <p className="bar-small">
          <span>© {now?.getFullYear() ?? 2026} {bar.copyright}</span>
          {hasDemoContent && <span data-testid="footer-demo-note">{bar.demo}</span>}
        </p>
      </div>
      <p id={DEMO_NOTE_ID} className="sr-only">
        Sample information
      </p>
    </footer>
  );
}
