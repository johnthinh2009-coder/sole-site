"use client";

/**
 * Browser-only demo state. Everything lives in localStorage on the visitor's
 * own device: there is no backend, no account server and no payment.
 *
 * The cart and the bookings sit behind two interfaces (`CartStore`,
 * `BookingStore`) and accounts behind `AuthProvider` (lib/auth.ts), so a real
 * backend can plug in later: write another implementation with the same shape
 * and export it as `cart` / `bookings` / `auth`. Components only use those.
 */
import { useSyncExternalStore } from "react";
import { type Cart, addItem, removeItem, sanitizeCart, setQty } from "@/lib/cart";
import { type SocietyCard, type StampEntry, addStamp, alignStampLog, emptyCard, redeem, removeStamp, sanitizeCard } from "@/lib/society";
import type { Booking } from "@/lib/booking";
import { menuItem, menuItems, societyRules } from "@/lib/content";

type Listener = () => void;

function createStore<T>(key: string | null, fallback: T, sanitize: (value: unknown) => T) {
  let cache: T = fallback;
  let loaded = false;
  const listeners = new Set<Listener>();

  const read = (): T => {
    if (key === null || typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : sanitize(JSON.parse(raw));
    } catch {
      return fallback;
    }
  };

  const get = (): T => {
    if (!loaded && typeof window !== "undefined") {
      cache = read();
      loaded = true;
    }
    return cache;
  };

  const set = (next: T | ((current: T) => T)) => {
    const value = typeof next === "function" ? (next as (current: T) => T)(get()) : next;
    cache = value;
    loaded = true;
    if (key !== null) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* storage full or blocked: keep the in-memory value */
      }
    }
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: Listener) => {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (key !== null && event.key === key) {
        cache = read();
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  const use = () => useSyncExternalStore(subscribe, get, () => fallback);

  return { get, set, use };
}

/* ───────────── cart ───────────── */

export interface CartStore {
  readonly kind: "demo" | "remote";
  /** React hook: the lines in the cart */
  useCart(): Cart;
  add(id: string, qty?: number): void;
  setQty(id: string, qty: number): void;
  remove(id: string): void;
  clear(): void;
}

const EMPTY_CART: Cart = [];
const cartStore = createStore<Cart>("sole.cart.v1", EMPTY_CART, (value) => sanitizeCart(value, (id) => menuItem(id) !== undefined));

export const localCartStore: CartStore = {
  kind: "demo",
  useCart: cartStore.use,
  add: (id, qty = 1) => cartStore.set((lines) => addItem(lines, id, qty)),
  setQty: (id, qty) => cartStore.set((lines) => setQty(lines, id, qty)),
  remove: (id) => cartStore.set((lines) => removeItem(lines, id)),
  clear: () => cartStore.set(EMPTY_CART),
};

/** The cart the site uses. */
export const cart: CartStore = localCartStore;
export const useCart = () => cart.useCart();

/* ───────────── The ŚOLE Society ───────────── */

const target = societyRules.stampsForReward;
const cardStore = createStore<SocietyCard>("sole.society.v1", emptyCard, (value) => sanitizeCard(value, target));

// what each stamp says (the item and the day): decoration only, the count above is the truth
const EMPTY_LOG: StampEntry[] = [];
const stampLogStore = createStore<StampEntry[]>("sole.society.stamps.v1", EMPTY_LOG, (value) =>
  Array.isArray(value)
    ? value
        .filter(
          (entry): entry is StampEntry =>
            typeof entry === "object" && entry !== null && typeof (entry as StampEntry).item === "string" && typeof (entry as StampEntry).date === "string",
        )
        .slice(0, target)
    : EMPTY_LOG,
);

const todayIso = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

/** Menu items for stamps that have no purchase behind them (the demo button, older stamps). */
const STAMP_ITEMS = ["Flat White", "Cappuccino", "Eggs on Toast", "Iced Latte", "Mortadella Focaccia", "Espresso", "Classic Açaí Bowl", "Cannoli"].filter((name) =>
  menuItems.some((item) => item.name === name),
);
export const stampFallback = (index: number): StampEntry => ({ item: STAMP_ITEMS[index % STAMP_ITEMS.length] ?? "Coffee", date: todayIso() });

export const useSocietyCard = cardStore.use;
export const useStampLog = stampLogStore.use;
export const societyActions = {
  /** One purchase = one stamp. `item` is what the stamp will say. */
  stamp: (item?: string) => {
    const before = cardStore.get();
    const after = addStamp(before, target);
    if (after === before) return;
    cardStore.set(after);
    const log = alignStampLog(stampLogStore.get(), after.stamps - 1, stampFallback);
    stampLogStore.set([...log, item ? { item, date: todayIso() } : stampFallback(after.stamps - 1)]);
  },
  redeem: () => {
    const before = cardStore.get();
    const after = redeem(before, target);
    if (after === before) return;
    cardStore.set(after);
    stampLogStore.set(EMPTY_LOG);
  },
  /** demo: n visits at once; stamps fill up to the card's eight, lifetime visits (the tier) keep counting */
  addVisits: (n: number) => {
    const before = cardStore.get();
    const stamps = Math.min(target, before.stamps + n);
    cardStore.set({ ...before, stamps, visits: before.visits + n });
    const log = alignStampLog(stampLogStore.get(), before.stamps, stampFallback);
    stampLogStore.set([...log, ...Array.from({ length: stamps - before.stamps }, (_, i) => stampFallback(before.stamps + i))]);
  },
  /** demo tools */
  undo: () => {
    const after = removeStamp(cardStore.get());
    cardStore.set(after);
    stampLogStore.set(stampLogStore.get().slice(0, after.stamps));
  },
  load: (stamps: number) => {
    cardStore.set((card) => {
      const next = Math.max(0, Math.min(target, Math.floor(stamps)));
      return { ...card, stamps: next, visits: Math.max(card.visits, next) };
    });
    stampLogStore.set(EMPTY_LOG);
  },
  /** demo: jump the lifetime visits to a tier's threshold (the card's stamps stay) */
  loadVisits: (visits: number) => {
    cardStore.set((card) => ({ ...card, visits: Math.max(card.stamps, Math.floor(visits)) }));
  },
  reset: () => {
    cardStore.set(emptyCard);
    stampLogStore.set(EMPTY_LOG);
  },
};

/* ───────────── bookings and quote requests ───────────── */

export type SavedBooking = Booking & { reference: string; createdAt: string };

/** A quote request: nothing is confirmed, the café calls back with a quote. */
export type SavedEnquiry = {
  kind: "function" | "catering";
  reference: string;
  createdAt: string;
  /** one line for lists, e.g. "Birthday for 20 guests, Brunch Table package" */
  summary: string;
  people: number;
  date: string;
  time: string;
  phone: string;
  email: string;
  notes: string;
  /** what was chosen: a package, or platters and their quantities */
  details: Record<string, string | number>;
};

export interface BookingStore {
  readonly kind: "demo" | "remote";
  /** React hooks: table requests and quote requests, newest first */
  useBookings(): SavedBooking[];
  useEnquiries(): SavedEnquiry[];
  saveBooking(booking: Booking): SavedBooking;
  saveEnquiry(enquiry: Omit<SavedEnquiry, "reference" | "createdAt">): SavedEnquiry;
  /** before the doors open: a name and an email on the opening list */
  joinList(entry: { name: string; email: string }): void;
}

export type ListEntry = { name: string; email: string; createdAt: string };
const EMPTY_LIST: ListEntry[] = [];

const EMPTY_BOOKINGS: SavedBooking[] = [];
const bookingStore = createStore<SavedBooking[]>("sole.bookings.v1", EMPTY_BOOKINGS, (value) =>
  Array.isArray(value)
    ? value.filter((entry): entry is SavedBooking => typeof entry === "object" && entry !== null && typeof (entry as SavedBooking).reference === "string")
    : EMPTY_BOOKINGS,
);

const EMPTY_ENQUIRIES: SavedEnquiry[] = [];
const enquiryStore = createStore<SavedEnquiry[]>("sole.enquiries.v1", EMPTY_ENQUIRIES, (value) =>
  Array.isArray(value)
    ? value.filter(
        (entry): entry is SavedEnquiry =>
          typeof entry === "object" &&
          entry !== null &&
          typeof (entry as SavedEnquiry).reference === "string" &&
          ((entry as SavedEnquiry).kind === "function" || (entry as SavedEnquiry).kind === "catering"),
      )
    : EMPTY_ENQUIRIES,
);

const listStore = createStore<ListEntry[]>("sole.openinglist.v1", EMPTY_LIST, (value) =>
  Array.isArray(value) ? value.filter((entry): entry is ListEntry => typeof entry === "object" && entry !== null && typeof (entry as ListEntry).email === "string") : EMPTY_LIST,
);

const reference = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase().slice(-6)}`;

export const localBookingStore: BookingStore = {
  kind: "demo",
  useBookings: bookingStore.use,
  useEnquiries: enquiryStore.use,
  saveBooking(booking) {
    const saved: SavedBooking = { ...booking, reference: reference("SO"), createdAt: new Date().toISOString() };
    bookingStore.set((list) => [saved, ...list].slice(0, 20));
    return saved;
  },
  saveEnquiry(enquiry) {
    const saved: SavedEnquiry = { ...enquiry, reference: reference("SQ"), createdAt: new Date().toISOString() };
    enquiryStore.set((list) => [saved, ...list].slice(0, 20));
    return saved;
  },
  joinList(entry) {
    listStore.set((list) => [{ ...entry, createdAt: new Date().toISOString() }, ...list.filter((e) => e.email !== entry.email)].slice(0, 20));
  },
};

/** The booking store the site uses. */
export const bookings: BookingStore = localBookingStore;
export const useBookings = () => bookings.useBookings();
export const useEnquiries = () => bookings.useEnquiries();

/* ───────────── demo account ───────────── */

/** The signed-in person. phone and birthday are optional profile details. */
export type Account = { name: string; email: string; phone?: string; birthday?: string };
type StoredUser = Account & { passwordHash: string };

const optionalText = (value: unknown, max: number) => (typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined);
const cleanAccount = (value: Partial<Account>): Account => ({
  name: String(value.name ?? "").slice(0, 60),
  email: String(value.email ?? "").slice(0, 120),
  ...(optionalText(value.phone, 20) ? { phone: optionalText(value.phone, 20) } : {}),
  ...(/^\d{4}-\d{2}-\d{2}$/.test(String(value.birthday ?? "")) ? { birthday: String(value.birthday) } : {}),
});

const usersStore = createStore<StoredUser[]>("sole.users.v1", [], (value) =>
  Array.isArray(value)
    ? value.filter(
        (user): user is StoredUser =>
          typeof user === "object" && user !== null && typeof (user as StoredUser).email === "string" && typeof (user as StoredUser).passwordHash === "string",
      )
    : [],
);

const sessionStore = createStore<Account | null>("sole.session.v1", null, (value) => {
  if (typeof value !== "object" || value === null) return null;
  const { name, email } = value as Partial<Account>;
  return typeof name === "string" && typeof email === "string" ? cleanAccount(value as Partial<Account>) : null;
});

export const useAccount = sessionStore.use;

/** Demo-only: the password never leaves the browser and is stored as a salted SHA-256 digest. */
async function digest(email: string, password: string): Promise<string> {
  const bytes = new TextEncoder().encode(`sole-demo:${email.toLowerCase()}:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

type Result = { ok: true } | { ok: false; error: string };
const publicPart = (user: StoredUser): Account => cleanAccount({ name: user.name, email: user.email, phone: user.phone, birthday: user.birthday });

export const accountActions = {
  async signUp(name: string, email: string, password: string): Promise<Result> {
    const key = email.trim().toLowerCase();
    if (usersStore.get().some((user) => user.email === key)) {
      return { ok: false, error: "There's already a demo account with that email on this device. Try signing in." };
    }
    const passwordHash = await digest(key, password);
    usersStore.set((users) => [...users, { name: name.trim(), email: key, passwordHash }]);
    sessionStore.set({ name: name.trim(), email: key });
    return { ok: true };
  },
  async logIn(email: string, password: string): Promise<Result> {
    const key = email.trim().toLowerCase();
    const user = usersStore.get().find((entry) => entry.email === key);
    if (!user || user.passwordHash !== (await digest(key, password))) {
      return { ok: false, error: "That email and password don't match a demo account on this device." };
    }
    sessionStore.set(publicPart(user));
    return { ok: true };
  },
  logOut: () => sessionStore.set(null),
  /** Profile edits: name, email, phone, birthday. The email stays unique on this device. */
  updateProfile(patch: Partial<Account>): Result {
    const current = sessionStore.get();
    if (!current) return { ok: false, error: "Please sign in first." };
    const next = cleanAccount({ ...current, ...patch, email: (patch.email ?? current.email).trim().toLowerCase() });
    if (next.name.trim().length < 2) return { ok: false, error: "Please tell us your name." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(next.email)) return { ok: false, error: "Enter a valid email address." };
    if (next.email !== current.email && usersStore.get().some((user) => user.email === next.email)) {
      return { ok: false, error: "Another demo account on this device already uses that email." };
    }
    usersStore.set((users) =>
      users.map((user) => {
        if (user.email !== current.email) return user;
        // phone and birthday are replaced, not merged, so a cleared field is really cleared
        return { ...next, passwordHash: user.passwordHash };
      }),
    );
    sessionStore.set(next);
    return { ok: true };
  },
};

/* ───────────── UI: cart drawer ───────────── */

const drawerStore = createStore<boolean>(null, false, Boolean);
export const useCartDrawer = drawerStore.use;
export const cartDrawer = {
  open: () => drawerStore.set(true),
  close: () => drawerStore.set(false),
};
