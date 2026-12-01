"use client";

import { useEffect, useRef, useState } from "react";
import { cart } from "@/lib/store";
import { opening } from "@/lib/content";
import { IconCheck, IconPlus } from "@/components/Icons";

type Props = {
  id: string;
  name: string;
  /** "text" is the quiet "+ add" link; "round" is the compact + button. */
  variant?: "text" | "round";
  className?: string;
};

export function AddButton({ id, name, variant = "text", className = "" }: Props) {
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const add = () => {
    cart.add(id);
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1400);
  };

  // not open yet: the menu is a preview, nothing can be added
  if (!opening.shop) return null;

  if (variant === "round") {
    return (
      <button type="button" onClick={add} className={`add-round ${className}`} aria-label={`Add ${name} to your order`} data-add={id}>
        <span className="sr-only" role="status">{added ? `${name} added to your order` : ""}</span>
        {added ? <IconCheck size={18} /> : <IconPlus size={18} />}
      </button>
    );
  }
  return (
    <button type="button" onClick={add} className={`add-text ${className}`} aria-label={`Add ${name} to your order`} data-add={id}>
      {added ? <IconCheck size={14} /> : <IconPlus size={14} />}
      <span aria-live="polite">{added ? "Added" : "Add"}</span>
    </button>
  );
}
