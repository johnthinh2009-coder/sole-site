import { describe, expect, it } from "vitest";
import {
  STAMPS_FOR_REWARD,
  addStamp,
  canRedeem,
  emptyCard,
  redeem,
  sanitizeCard,
  stampsRemaining,
  type SocietyCard,
} from "@/lib/society";
import { societyRules } from "@/lib/content";

const stampTimes = (passport: SocietyCard, times: number) =>
  Array.from({ length: times }).reduce<SocietyCard>((current) => addStamp(current), passport);

describe("ŚOLE Society rules", () => {
  it("needs eight stamps for a free coffee, as the content says", () => {
    expect(STAMPS_FOR_REWARD).toBe(8);
    expect(societyRules.stampsForReward).toBe(STAMPS_FOR_REWARD);
  });

  it("one purchase adds exactly one stamp", () => {
    const one = addStamp(emptyCard);
    expect(one.stamps).toBe(1);
    expect(addStamp(one).stamps).toBe(2);
    expect(emptyCard.stamps).toBe(0); // not mutated
  });

  it("cannot redeem before eight stamps", () => {
    const seven = stampTimes(emptyCard, 7);
    expect(seven.stamps).toBe(7);
    expect(canRedeem(seven)).toBe(false);
    expect(redeem(seven)).toBe(seven);
    expect(stampsRemaining(seven)).toBe(1);
  });

  it("eight stamps unlock the free coffee", () => {
    const eight = stampTimes(emptyCard, 8);
    expect(eight.stamps).toBe(8);
    expect(canRedeem(eight)).toBe(true);
    expect(stampsRemaining(eight)).toBe(0);
  });

  it("a full card stays at eight until it is redeemed", () => {
    const over = stampTimes(emptyCard, 12);
    expect(over.stamps).toBe(8);
  });

  it("redeeming resets the card and counts the reward", () => {
    const eight = stampTimes(emptyCard, 8);
    const after = redeem(eight);
    expect(after).toEqual({ stamps: 0, redeemed: 1 });
    expect(canRedeem(after)).toBe(false);
    const second = redeem(stampTimes(after, 8));
    expect(second).toEqual({ stamps: 0, redeemed: 2 });
  });

  it("cleans up whatever is found in storage", () => {
    expect(sanitizeCard(null)).toEqual(emptyCard);
    expect(sanitizeCard("x")).toEqual(emptyCard);
    expect(sanitizeCard({ stamps: 99, redeemed: 2 })).toEqual({ stamps: 8, redeemed: 2 });
    expect(sanitizeCard({ stamps: -4, redeemed: "many" })).toEqual({ stamps: 0, redeemed: 0 });
    expect(sanitizeCard({ stamps: 3.9 })).toEqual({ stamps: 3, redeemed: 0 });
  });
});
