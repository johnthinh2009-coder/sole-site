"use client";

import { type ReactNode, useSyncExternalStore } from "react";

export type BookType = "table" | "function" | "catering";
const TYPES: Array<[BookType, string]> = [
  ["table", "Table"],
  ["function", "Function"],
  ["catering", "Catering"],
];

// the tab lives in the URL (?type=table|function|catering) so it can be linked to
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
};
const read = (): BookType => {
  const type = new URLSearchParams(window.location.search).get("type");
  return type === "function" || type === "catering" ? type : "table";
};

/** Table · Function · Catering, at the top of /book. Table is exactly the table booking. */
export function BookTabs({ table, fn, catering }: { table: ReactNode; fn: ReactNode; catering: ReactNode }) {
  const type = useSyncExternalStore(subscribe, read, () => "table" as BookType);
  const choose = (next: BookType) => {
    window.history.replaceState(null, "", next === "table" ? "/book/" : `/book/?type=${next}`);
    listeners.forEach((l) => l());
  };
  return (
    <>
      <div className="bk-tabs" role="tablist" aria-label="What would you like to book?" data-testid="book-tabs">
        {TYPES.map(([key, label]) => (
          <button key={key} type="button" role="tab" id={`book-tab-${key}`} aria-selected={type === key} aria-controls="book-panel" onClick={() => choose(key)} data-testid={`book-tab-${key}`}>
            {label}
          </button>
        ))}
      </div>
      <div id="book-panel" role="tabpanel" aria-labelledby={`book-tab-${type}`} data-type={type} data-testid="book-panel">
        {type === "table" ? table : type === "function" ? fn : catering}
      </div>
    </>
  );
}
