"use client";

import { clipImages, site } from "@/lib/content";
import { useCarry } from "@/lib/bookCarry";
import { firstName } from "@/lib/auth";
import { Picture } from "@/components/Picture";
import { Spotlight } from "@/components/graphic/Spotlight";
import { LabelCup } from "@/components/LabelCup";
import { OrderLabel } from "@/components/OrderLabel";
import { labelRows, seeYou } from "@/components/BookStepper";

/**
 * The one object under the spotlight on /book, beside the questions: the sand cup for a table,
 * the spritz glass for a function, a stack of kraft pastry boxes for catering. Each answer is
 * written on its label in barista marker (×5, then Sat 7pm, then the name). When the request is
 * made the cup gets its lid and makes a slow half turn ("See you Saturday, Ada."); the glass and
 * the boxes rise a little under the light.
 */
export function BookObject() {
  const c = useCarry();
  const rows = labelRows(c.kind, c);
  const label = <OrderLabel rows={rows} state={c.done ? "success" : "rest"} />;
  const who = firstName(c.name.trim());
  // "Thanks — we’ll call you…" with the name in it
  const quoted = who ? site.book.quote.replace(/^Thanks\s*—\s*we/, `Thanks, ${who}. We`) : site.book.quote;
  const line = c.done ? (c.kind === "table" ? seeYou(c.date, c.name) : quoted) : "";
  // one pastry box for every ten people, up to a stack of five
  const boxes = Math.max(1, Math.min(5, Math.ceil(c.guests / 10)));
  return (
    <aside className="bko" data-kind={c.kind} data-done={c.done || undefined} aria-label="Your order, on the counter" data-testid="order-line">
      {c.kind === "table" ? (
        <LabelCup moment={c.done ? "success" : "rest"} turn={c.done} sizes="(max-width: 899px) 34vw, 260px" className="bko-cup" testId="book-object">
          {label}
        </LabelCup>
      ) : (
        <Spotlight as="div" variant="object" className="bko-thing" data-testid="book-object">
          {c.kind === "function" ? (
            <span className="bko-glass">
              <Picture image={clipImages.stickers.spritz} sizes="(max-width: 899px) 30vw, 220px" alt="" eager />
              <span className="bko-tag">{label}</span>
            </span>
          ) : (
            <span className="bko-boxes">
              <span className="bko-croissant">
                <Picture image={clipImages.stickers.croissant} sizes="(max-width: 899px) 22vw, 140px" alt="" eager />
              </span>
              {Array.from({ length: boxes }, (_, i) => (
                <span key={i} className={`bko-box ${i === boxes - 1 ? "bko-box--front" : ""}`.trim()} style={{ ["--i" as string]: boxes - 1 - i }} data-testid="ol-box">
                  {i === boxes - 1 && <span className="bko-box-label">{label}</span>}
                </span>
              ))}
              <span className="bko-method">{c.method === "delivery" ? "Delivered to you" : "Pick-up at the counter"}</span>
            </span>
          )}
        </Spotlight>
      )}
      <p className="bko-line" aria-live="polite" data-testid="see-you">
        {line}
      </p>
    </aside>
  );
}
