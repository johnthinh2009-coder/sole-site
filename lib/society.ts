/**
 * The ŚOLE Society rules: pure functions.
 *   • one visit (one purchase) = one stamp
 *   • 8 stamps = a coffee on us
 *   • redeeming the coffee resets the card to zero
 * A full card stays full (extra purchases don't spill over) until it is redeemed.
 */

export const STAMPS_FOR_REWARD = 8;

export type SocietyCard = {
  stamps: number;
  /** Lifetime count of coffees redeemed. */
  redeemed: number;
};

export const emptyCard: SocietyCard = { stamps: 0, redeemed: 0 };

export function addStamp(card: SocietyCard, target = STAMPS_FOR_REWARD): SocietyCard {
  if (card.stamps >= target) return card;
  return { ...card, stamps: card.stamps + 1 };
}

export function canRedeem(card: SocietyCard, target = STAMPS_FOR_REWARD): boolean {
  return card.stamps >= target;
}

export function redeem(card: SocietyCard, target = STAMPS_FOR_REWARD): SocietyCard {
  if (!canRedeem(card, target)) return card;
  return { stamps: 0, redeemed: card.redeemed + 1 };
}

export function stampsRemaining(card: SocietyCard, target = STAMPS_FOR_REWARD): number {
  return Math.max(0, target - card.stamps);
}

export function sanitizeCard(value: unknown, target = STAMPS_FOR_REWARD): SocietyCard {
  if (typeof value !== "object" || value === null) return emptyCard;
  const { stamps, redeemed } = value as { stamps?: unknown; redeemed?: unknown };
  const whole = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0);
  return { stamps: Math.min(target, whole(stamps)), redeemed: whole(redeemed) };
}

/** Demo tool only: take the last stamp back off (never below zero). */
export function removeStamp(card: SocietyCard): SocietyCard {
  if (card.stamps <= 0) return card;
  return { ...card, stamps: card.stamps - 1 };
}

/** What a stamp records: the item bought and the day (YYYY-MM-DD). */
export type StampEntry = { item: string; date: string };

/** Keep the stamp log in step with the count: trim extras, fill gaps with a default entry. */
export function alignStampLog(log: StampEntry[], stamps: number, fallback: (index: number) => StampEntry): StampEntry[] {
  return Array.from({ length: stamps }, (_, i) => log[i] ?? fallback(i));
}

/** A member number that looks the part: SO-DDMM-NNNN (day and month of joining, four digits from the name). */
export function memberNumber(name: string, joined: string): string {
  const [, month = "00", day = "00"] = joined.split("-");
  let hash = 427;
  for (const char of name.trim().toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) % 10000;
  return `SO-${day}${month}-${String(hash).padStart(4, "0")}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-11-27" → "27 Nov" */
export function stampDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return y && m && d ? `${d} ${MONTHS[m - 1]}` : "";
}

/** A small stable tilt per stamp (−7° … +7°), so no two seals sit the same way. */
export function stampTilt(index: number, card: number): number {
  const h = (index * 37 + card * 91 + 13) % 15;
  return h - 7;
}
