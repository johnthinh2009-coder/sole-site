"use client";

import { useEffect, useRef, useState } from "react";
import { cartTotalCents, countItems, formatCents, toCents } from "@/lib/cart";
import { STAMPS_FOR_REWARD } from "@/lib/society";
import { business, menuItem, site } from "@/lib/content";
import { cart, cartDrawer, societyActions, useCart, useCartDrawer, useSocietyCard } from "@/lib/store";
import { IconArrowUpRight, IconCheck, IconClose, IconMinus, IconPlus } from "@/components/Icons";
import { Button } from "@/components/Button";

/** The cart: an ivory slide-over with a gold hairline. Demo only: no payment is taken. */
export function CartDrawer() {
  const open = useCartDrawer();
  const lines = useCart();
  const card = useSocietyCard();
  const [placed, setPlaced] = useState<null | { stamped: boolean; stamps: number }>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPlaced(null);
        cartDrawer.close();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const controls = Array.from(panel.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"));
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = overflow;
      lastFocus.current?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  const close = () => {
    setPlaced(null);
    cartDrawer.close();
  };

  const total = cartTotalCents(lines, (id) => menuItem(id)?.price);
  const count = countItems(lines);

  const placeDemoOrder = () => {
    const before = card.stamps;
    societyActions.stamp(menuItem(lines[0]?.id ?? "")?.name);
    cart.clear();
    const stamped = before < STAMPS_FOR_REWARD;
    setPlaced({ stamped, stamps: stamped ? before + 1 : before });
  };

  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-label="Your order" data-testid="cart-drawer">
      <button type="button" className="drawer-scrim" onClick={close} aria-label="Close your order" tabIndex={-1} />
      <div className="drawer-panel" ref={panelRef} tabIndex={-1}>
        <div className="drawer-head">
          <div>
            <h2 className="drawer-title">Your order</h2>
            <p className="note" data-testid="cart-demo-note">
              {site.cart.demoNote}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close" data-testid="cart-close">
            <IconClose size={20} />
          </button>
        </div>

        {placed ? (
          <div className="drawer-body" data-testid="order-placed">
            <div className="drawer-placed">
              <span className="drawer-placed-icon">
                <IconCheck size={24} />
              </span>
              <h3 className="drawer-title">Demo order placed</h3>
              <p>
                This is a browser-only demo, so no order reached the café and nothing was charged.
                {placed.stamped
                  ? ` One visit, one stamp: your Society card now has ${placed.stamps} of ${STAMPS_FOR_REWARD}.`
                  : " Your Society card is already full: redeem your coffee to start a new card."}
              </p>
              <Button href="/society/" onClick={close}>
                See your card
              </Button>
            </div>
          </div>
        ) : lines.length === 0 ? (
          <div className="drawer-body">
            <div className="drawer-placed" data-testid="cart-empty">
              <h3 className="drawer-title">Nothing here yet</h3>
              <p>Add a coffee, something from brunch or a focaccia.</p>
              <Button href="/menu/" onClick={close}>
                See the menu
              </Button>
            </div>
          </div>
        ) : (
          <>
            <ul className="drawer-body drawer-lines" data-testid="cart-lines">
              {lines.map((line) => {
                const item = menuItem(line.id);
                if (!item) return null;
                return (
                  <li key={line.id} className="drawer-line" data-testid={`cart-line-${line.id}`}>
                    <div className="drawer-thumb">
                      <span aria-hidden="true">{item.name.charAt(0)}</span>
                    </div>
                    <div className="drawer-line-main">
                      <p className="drawer-line-name">{item.name}</p>
                      <p className="price note">{formatCents(toCents(item.price))} each</p>
                      <div className="drawer-line-tools">
                        <div className="qty">
                          <button type="button" onClick={() => cart.setQty(line.id, line.qty - 1)} aria-label={`One fewer ${item.name}`} data-testid={`qty-minus-${line.id}`}>
                            <IconMinus size={14} />
                          </button>
                          <span className="price" aria-label={`Quantity ${line.qty}`} data-testid={`qty-${line.id}`}>
                            {line.qty}
                          </span>
                          <button type="button" onClick={() => cart.setQty(line.id, line.qty + 1)} aria-label={`One more ${item.name}`} data-testid={`qty-plus-${line.id}`}>
                            <IconPlus size={14} />
                          </button>
                        </div>
                        <button type="button" className="drawer-remove text-link" onClick={() => cart.remove(line.id)} data-testid={`remove-${line.id}`}>
                          Remove
                        </button>
                      </div>
                    </div>
                    <p className="price drawer-line-total">{formatCents(toCents(item.price) * line.qty)}</p>
                  </li>
                );
              })}
            </ul>

            <div className="drawer-foot">
              <div className="drawer-total">
                <span>
                  Total ({count} {count === 1 ? "item" : "items"})
                </span>
                <span className="price drawer-total-value" data-testid="cart-total">
                  {formatCents(total)}
                </span>
              </div>
              <Button className="drawer-place" onClick={placeDemoOrder} data-testid="place-order">
                Place demo order
              </Button>
              {business.orderUrl && (
                <Button external variant="secondary" className="drawer-place" href={business.orderUrl} target="_blank" rel="noreferrer">
                  Order online <IconArrowUpRight size={15} />
                </Button>
              )}
              <p className="note">Sample prices. A demo order adds one stamp to your ŚOLE Society card.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
