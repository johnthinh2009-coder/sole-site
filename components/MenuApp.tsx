"use client";

import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { business, formatPrice, type MenuGroup, type MenuItem } from "@/lib/content";
import { defaultView, highlightParts, matches, parseView, SORTS, sortItems, viewToSearch, type MenuView, type Sort } from "@/lib/menu-view";
import { AddButton } from "@/components/AddButton";
import { ItemSheet } from "@/components/ItemSheet";
import { IconClose } from "@/components/Icons";

const desktop = "(min-width: 760px)";
const PER_PAGE = 4;
const STORY = "journey";

type Section = { id: string; label: string; items: MenuItem[]; note?: string };
type Leaf = { id: string; label: string; items: MenuItem[]; note?: string; part: number; parts: number };
type Turn = { id: number; direction: "next" | "previous" | "open" | "close"; front?: Leaf; back?: Leaf };

function subscribeWidth(callback: () => void) {
  const list = window.matchMedia(desktop);
  list.addEventListener("change", callback);
  return () => list.removeEventListener("change", callback);
}

function createViewStore(read: () => MenuView) {
  let view = typeof window === "undefined" ? defaultView : read();
  let timer = 0;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());
  const sync = () => {
    window.clearTimeout(timer);
    view = read();
    emit();
  };
  return {
    get: () => view,
    sync,
    subscribe(listener: () => void) {
      listeners.add(listener);
      window.addEventListener("popstate", sync);
      window.addEventListener("hashchange", sync);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("popstate", sync);
        window.removeEventListener("hashchange", sync);
        window.clearTimeout(timer);
      };
    },
    set(patch: Partial<MenuView>, push = false) {
      view = { ...view, ...patch };
      emit();
      window.clearTimeout(timer);
      const write = () => {
        const url = window.location.pathname + viewToSearch(view);
        if (url === window.location.pathname + window.location.search + window.location.hash) return;
        if (push) window.history.pushState(null, "", url);
        else window.history.replaceState(null, "", url);
      };
      if ("q" in patch && !push) timer = window.setTimeout(write, 160);
      else write();
    },
  };
}

function Mark({ text, query }: { text: string; query: string }) {
  return highlightParts(text, query).map((part, index) => part.hit ? <mark key={index}>{part.text}</mark> : part.text);
}

function MenuLine({ item, query = "", onOpen, onLocate }: {
  item: MenuItem;
  query?: string;
  onOpen?: (id: string) => void;
  onLocate?: (id: string, itemId: string) => void;
}) {
  return (
    <article className="menu-line" data-item={item.id} data-section={item.tab} data-price={item.price}>
      <div className="menu-line-copy">
        {onLocate && <button type="button" className="menu-result-section" onClick={() => onLocate(item.sectionId, item.id)}>{item.section}</button>}
        <h3>
          {onOpen ? (
            <button type="button" className="menu-item-name" onClick={() => onOpen(item.id)} aria-haspopup="dialog" data-testid={`open-${item.id}`}>
              <Mark text={item.name} query={query} />
            </button>
          ) : item.name}
        </h3>
        {item.description && <p><Mark text={item.description} query={query} /></p>}
      </div>
      <span className="menu-price price">{formatPrice(item.price)}</span>
      {onOpen && <AddButton id={item.id} name={item.name} variant="round" className="menu-add" />}
    </article>
  );
}

function LeafContent({ leaf, onOpen }: { leaf: Leaf; onOpen?: (id: string) => void }) {
  const story = leaf.id === STORY;
  return (
    <>
      <PrintFrame />
      <div className={story ? "menu-leaf-heading menu-journey-heading" : "menu-leaf-heading"}>
        <h2>{leaf.label}</h2>
        {leaf.note && <p>{leaf.note}</p>}
      </div>
      {story ? (
        <div className="menu-journey">
          {business.story.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <p>{business.story.closing}</p>
          <span className="menu-cover-mark" aria-hidden="true"><span className="mark mark-wordmark" /></span>
        </div>
      ) : (
        <div className="menu-lines">
          {leaf.items.map((item) => <MenuLine key={item.id} item={item} onOpen={onOpen} />)}
        </div>
      )}
      {leaf.parts > 1 && <p className="menu-folio">{leaf.part} / {leaf.parts}</p>}
    </>
  );
}

function PrintFrame() {
  return <svg className="menu-ornament" viewBox="0 0 180 250" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="M9 1h162q0 8 8 8v232q-8 0-8 8H9q0-8-8-8V9q8 0 8-8Z" stroke="currentColor" strokeWidth=".75"/><path d="M12 4h156q2 6 8 8v226q-6 2-8 8H12q-2-6-8-8V12q6-2 8-8Z" stroke="currentColor" strokeWidth=".55"/></svg>;
}

function CoverFace() {
  return (
    <span className="menu-cover-face">
      <PrintFrame />
      <span className="menu-cover-mark"><span className="mark mark-wordmark" /></span>
      <span className="menu-cover-brand">Coffee House &amp; Bar</span>
      <span className="menu-cover-place">Est. 2026</span>
    </span>
  );
}

export function MenuApp({ groups }: { groups: MenuGroup[] }) {
  const allItems = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const sections = useMemo(() => {
    const list: Section[] = [{ id: STORY, label: business.story.headline, items: [] }];
    for (const group of groups) {
      const byId = new Map<string, Section>();
      for (const item of group.items) {
        if (!byId.has(item.sectionId)) {
          byId.set(item.sectionId, { id: item.sectionId, label: item.section, items: [], note: byId.size === 0 ? group.note : undefined });
        }
        byId.get(item.sectionId)?.items.push(item);
      }
      list.push(...byId.values());
    }
    return list;
  }, [groups]);
  const [store] = useState(() => createViewStore(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("cat") && window.location.hash) params.set("cat", window.location.hash.slice(1));
    return parseView(params.toString(), (id) => sections.some((section) => section.id === id), (id) => allItems.some((item) => item.id === id));
  }));
  const view = useSyncExternalStore(store.subscribe, store.get, () => defaultView);
  const wide = useSyncExternalStore(subscribeWidth, () => window.matchMedia(desktop).matches, () => false);
  const [opened, setOpened] = useState(false);
  const [position, setPosition] = useState<{ category: string; index: number } | null>(null);
  const [turn, setTurn] = useState<Turn | null>(null);
  const sequence = useRef(0);
  const turnUntil = useRef(0);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLButtonElement>(null);
  const turnRef = useRef<HTMLDivElement>(null);
  const explorerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => { store.sync(); }, [store]);
  useLayoutEffect(() => {
    explorerRef.current?.closest("main")?.removeAttribute("data-menu-pending");
  }, [view]);

  useLayoutEffect(() => {
    const overlay = turnRef.current;
    if (!overlay || !wide || (turn?.direction !== "open" && turn?.direction !== "close")) return;
    const coverWidth = 334;
    overlay.style.setProperty("--cover-scale-x", String(coverWidth / overlay.offsetWidth));
    overlay.style.setProperty("--cover-scale-y", String(coverWidth / .775 / overlay.offsetHeight));
  }, [turn, wide]);

  const query = view.q.trim();
  const selectedItem = allItems.find((item) => item.id === view.item);
  const category = view.cat || (!opened ? selectedItem?.sectionId : undefined) || STORY;
  const isOpen = opened || Boolean(view.cat || view.item);
  const leaves = useMemo(() => sections.flatMap((section) => {
    const sorted = sortItems(section.items, view.sort);
    const parts = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
    return Array.from({ length: parts }, (_, index): Leaf => ({
      id: section.id,
      label: section.label,
      items: sorted.slice(index * PER_PAGE, (index + 1) * PER_PAGE),
      note: index === 0 ? section.note : undefined,
      part: index + 1,
      parts,
    }));
  }), [sections, view.sort]);
  const defaultIndex = Math.max(0, leaves.findIndex((leaf) => leaf.id === category));
  const index = position?.category === category ? position.index : defaultIndex;
  const start = wide ? index - index % 2 : index;
  const step = wide ? 2 : 1;
  const visible = leaves.slice(start, start + step);
  const results = useMemo(() => query ? sortItems(allItems.filter((item) => matches(item, query)), view.sort) : [], [allItems, query, view.sort]);

  function animate(direction: Turn["direction"], front?: Leaf, back?: Leaf) {
    const now = performance.now();
    const paging = direction === "next" || direction === "previous";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || (paging && now < turnUntil.current)) {
      setTurn(null);
      return;
    }
    turnUntil.current = now + (wide ? 570 : 360);
    setTurn({ id: ++sequence.current, direction, front, back });
  }

  function openBook() {
    setOpened(true);
    animate("open", undefined, leaves[0]);
    requestAnimationFrame(() => stageRef.current?.focus({ preventScroll: true }));
  }

  function closeBook() {
    setOpened(false);
    setPosition(null);
    store.set({ q: "", cat: "", item: "" });
    animate("close", undefined, visible[0]);
    requestAnimationFrame(() => coverRef.current?.focus({ preventScroll: true }));
  }

  function flip(direction: -1 | 1) {
    const next = start + direction * step;
    if (next < 0 || next >= leaves.length) return;
    animate(direction > 0 ? "next" : "previous", direction > 0 ? visible.at(-1) : visible[0], leaves[next + (direction < 0 && wide ? 1 : 0)]);
    setPosition({ category, index: next });
    const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.testid : undefined;
    if ((next === 0 && focused === "menu-prev") || (next + step >= leaves.length && focused === "menu-next")) {
      stageRef.current?.focus({ preventScroll: true });
    }
  }

  function locate(id: string, itemId?: string) {
    setOpened(true);
    const target = leaves.findIndex((leaf) => leaf.id === id && (!itemId || leaf.items.some((item) => item.id === itemId)));
    setPosition({ category: id, index: Math.max(0, target) });
    setTurn(null);
    store.set({ q: "", cat: id, item: "" });
    if (itemId) requestAnimationFrame(() => {
      stageRef.current?.querySelector<HTMLElement>(`[data-testid="open-${CSS.escape(itemId)}"]`)?.focus();
    });
  }

  function readKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || !isOpen || query) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      flip(event.key === "ArrowRight" ? 1 : -1);
    }
  }

  function resetSwipe(stage: HTMLDivElement) {
    gesture.current = null;
    delete stage.dataset.swipe;
    stage.style.removeProperty("--menu-swipe");
  }

  function moveSwipe(event: PointerEvent<HTMLDivElement>) {
    const from = gesture.current;
    if (!isOpen || from?.id !== event.pointerId) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    const stage = event.currentTarget;
    stage.dataset.swipe = "";
    const atBoundary = dx > 0 ? start === 0 : start + step >= leaves.length;
    const travel = Math.max(-13, Math.min(13, dx * (atBoundary ? 0.05 : 0.17)));
    stage.style.setProperty("--menu-swipe", travel + "px");
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const from = gesture.current;
    resetSwipe(event.currentTarget);
    if (from?.id !== event.pointerId || !isOpen || query) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.35) flip(dx < 0 ? 1 : -1);
  }

  const openItem = (id: string) => store.set({ item: id }, true);
  const pageLabel = wide && visible.length > 1 ? `Pages ${start + 1}–${start + 2} of ${leaves.length}` : `Page ${start + 1} of ${leaves.length}`;

  return (
    <div ref={explorerRef} className="menu-explorer container" data-testid="menu-explorer" data-open={isOpen || undefined}>
      <div className="menu-toolbar" data-testid="menu-toolbar">
        <div className="menu-search">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4 4" /></svg>
          <input type="search" placeholder="Find a dish or drink" aria-label="Search the menu" value={view.q} onChange={(event) => store.set({ q: event.target.value })} maxLength={60} enterKeyHint="search" autoComplete="off" data-testid="menu-search" />
          {view.q && <button type="button" aria-label="Clear search" onClick={() => store.set({ q: "" })}><IconClose size={16} /></button>}
        </div>
        <label className="menu-select">
          <span className="sr-only">Menu categories</span>
          <select aria-label="Menu categories" value={isOpen && !query ? (leaves[index]?.id ?? category) : ""} onChange={(event) => event.target.value && locate(event.target.value)} data-testid="menu-categories">
            <option value="" disabled>Contents</option>
            {sections.map((section) => <option key={section.id} value={section.id}>{section.label}</option>)}
          </select>
        </label>
        <label className="menu-select menu-sort">
          <span className="sr-only">Sort the menu</span>
          <select aria-label="Sort the menu" value={view.sort} onChange={(event) => store.set({ sort: event.target.value as Sort })} data-testid="menu-sort">
            {SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      {query ? (
        <section className="menu-results" aria-label="Search results">
          <div className="menu-results-head">
            <h2>Search results</h2>
            <p aria-live="polite" data-testid="menu-count">{results.length} {results.length === 1 ? "match" : "matches"} for “{query}”</p>
            <button type="button" className="menu-link" onClick={() => store.set({ q: "" })}>Back to the menu</button>
          </div>
          {results.length > 0 ? (
            <div className="menu-result-lines" data-testid="menu-flat">
              {results.map((item) => <MenuLine key={item.id} item={item} query={query} onOpen={openItem} onLocate={locate} />)}
            </div>
          ) : (
            <div className="menu-empty" data-testid="menu-empty">
              <p>Try a dish, drink or ingredient such as eggs, focaccia or spritz.</p>
              <button type="button" className="menu-link" onClick={() => store.set({ q: "" })} data-testid="clear-search">Clear search</button>
            </div>
          )}
        </section>
      ) : (
        <div className="menu-reader" onKeyDown={readKeys}>
          <div ref={stageRef} className="menu-stage" data-testid="menu-stage" role={isOpen ? "region" : undefined} aria-label={isOpen ? "Menu book" : undefined} tabIndex={isOpen ? 0 : undefined} data-transition={turn?.direction} data-spread={isOpen && wide || undefined}
            onPointerDown={(event) => {
              if (event.pointerType === "touch" && !(event.target as HTMLElement).closest("button, a, input, select")) {
                gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
              }
            }}
            onPointerMove={moveSwipe}
            onPointerUp={finishSwipe}
            onPointerCancel={(event) => resetSwipe(event.currentTarget)}
          >
            {isOpen ? (
              <div className="menu-spread" data-testid="menu-spread">
                {visible.map((leaf) => (
                  <section key={`${leaf.id}-${leaf.part}`} className="menu-leaf" aria-label={leaf.label}>
                    <LeafContent leaf={leaf} onOpen={openItem} />
                  </section>
                ))}
                {wide && visible.length === 1 && <div className="menu-leaf menu-blank" aria-hidden="true" />}
              </div>
            ) : (
              <button type="button" className="menu-cover" ref={coverRef} onClick={openBook} data-testid="menu-cover" aria-label="Open the menu">
                <CoverFace />
                <span className="menu-cover-action">Open the menu <span aria-hidden="true">↗</span></span>
              </button>
            )}

            {turn && (
              <div key={turn.id} ref={turnRef} className="menu-turn" data-direction={turn.direction} onAnimationEnd={(event) => {
                if (event.currentTarget === event.target) setTurn((current) => current?.id === turn.id ? null : current);
              }} aria-hidden="true" inert>
                <div className="menu-turn-face menu-turn-front">
                  {turn.front ? <LeafContent leaf={turn.front} /> : <CoverFace />}
                </div>
                <div className="menu-turn-face menu-turn-back">
                  {turn.back && <LeafContent leaf={turn.back} />}
                </div>
              </div>
            )}
          </div>
          {isOpen && (
            <nav className="menu-pagination" aria-label="Menu pages">
              <button type="button" aria-label="Previous page" onClick={() => flip(-1)} disabled={start === 0} data-testid="menu-prev"><span aria-hidden="true">←</span> <span>Previous</span></button>
              <span className="menu-page-position" aria-live="polite" aria-atomic="true">
                {pageLabel}<span className="sr-only">. {visible.map((leaf) => leaf.label).join(", ")}</span>
              </span>
              <button type="button" aria-label="Next page" onClick={() => flip(1)} disabled={start + step >= leaves.length} data-testid="menu-next"><span>Next</span> <span aria-hidden="true">→</span></button>
              <button type="button" className="menu-close menu-link" onClick={closeBook} data-testid="menu-close">Close menu</button>
            </nav>
          )}
        </div>
      )}
      {selectedItem && <ItemSheet key={selectedItem.id} item={selectedItem} onClose={() => {
        if (!opened && !query && !view.cat) locate(selectedItem.sectionId, selectedItem.id);
        else store.set({ item: "" });
      }} />}
    </div>
  );
}
