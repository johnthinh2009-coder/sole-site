"use client";

import { useEffect, useRef, useState } from "react";
import { type ImageAsset, formatPrice, opening, signaturePanels, site } from "@/lib/content";
import { cart } from "@/lib/store";
import { input, onTick } from "@/lib/ticker";

function Photo({ img, eager }: { img: ImageAsset; eager?: boolean }) {
  const set = (ext: string) => img.widths.map((w) => `${img.file}-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture className="sig-photo">
      <source type="image/avif" srcSet={set("avif")} sizes="(max-width: 899px) 220vw, 100vw" />
      <source type="image/webp" srcSet={set("webp")} sizes="(max-width: 899px) 220vw, 100vw" />
      <img src={`${img.file}-${img.widths[1]}.webp`} width={img.width} height={img.height} alt={img.alt} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
    </picture>
  );
}

/** "Add to order": a small text button on the existing cart */
function AddToOrder({ id, name }: { id: string; name: string }) {
  const [added, setAdded] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  if (!opening.shop) return null;
  return (
    <button
      type="button"
      className="sig-add"
      aria-label={`Add ${name} to your order`}
      onClick={() => {
        cart.add(id);
        setAdded(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setAdded(false), 1500);
      }}
      data-testid={`sig-add-${id}`}
    >
      <span aria-live="polite">{added ? "Added" : "Add to order"}</span>
    </button>
  );
}

/**
 * Signatures, after the CUP reference: three drinks, one at a time. The name is
 * huge (Cormorant, ~22vw) and tone-on-tone behind the drink; the number sits
 * top-left, the price from menu.json and "Add to order" below. Desktop: a
 * pinned section, the panel changes with the scroll (the colour cross-fades,
 * the type slides 40px, the drink cross-fades in place). Phones: swipe.
 */
export function Signatures() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = ref.current;
    if (!section || !window.matchMedia("(min-width: 900px)").matches) return;
    let top = 0;
    let span = 1;
    const measure = () => {
      top = section.getBoundingClientRect().top + window.scrollY;
      span = Math.max(1, section.offsetHeight - window.innerHeight);
    };
    let current = 0;
    const tick = () => {
      const p = Math.max(0, Math.min(0.999, (input.scrollY - top) / span));
      const next = Math.floor(p * signaturePanels.length);
      if (next !== current) {
        current = next;
        setActive(next);
      }
    };
    let unsubscribe: (() => void) | null = null;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !unsubscribe) {
        measure();
        unsubscribe = onTick(tick);
      } else if (!entry.isIntersecting && unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
    });
    observer.observe(section);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      unsubscribe?.();
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section ref={ref} className="sigs" aria-labelledby="sigs-title" data-active={active} data-testid="signatures">
      <div className="sigs-pin">
        <h2 id="sigs-title" className="caps sigs-kicker">
          {site.signatures.kicker}
        </h2>
        <ul className="sigs-row">
          {signaturePanels.map((panel, i) => (
            <li key={panel.item.id} className={`sig sig--${panel.tone}`} data-on={i === active || undefined} data-testid="signature">
              <Photo img={panel.image} eager={i === 0} />
              <div className="sig-type" aria-hidden="true">
                <p className="sig-giant" style={{ ["--gs" as string]: `${Math.min(21, 205 / panel.item.name.length).toFixed(2)}vw` }}>
                  {panel.item.name}
                </p>
              </div>
              <span className="sig-num">{String(i + 1).padStart(2, "0")}</span>
              <div className="sig-foot">
                <h3 className="sig-name">{panel.item.name}</h3>
                <p className="sig-price price" data-testid="signature-price">
                  {formatPrice(panel.item.price)}
                </p>
                <AddToOrder id={panel.item.id} name={panel.item.name} />
              </div>
            </li>
          ))}
        </ul>
        <ol className="sigs-dots" aria-hidden="true">
          {signaturePanels.map((panel, i) => (
            <li key={panel.item.id} data-on={i === active || undefined} />
          ))}
        </ol>
      </div>
    </section>
  );
}
