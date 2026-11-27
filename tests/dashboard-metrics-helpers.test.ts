import { getMerchants } from "@/lib/data";
import type { Merchant } from "@/lib/data";
import {
  countMerchantsByStatus,
  countMerchantsWithPendingPayout,
  weightedMonthlyGrowth,
} from "@/lib/metrics";

function makeMerchant(overrides: Partial<Merchant> = {}): Merchant {
  return {
    id: "mrc_test",
    name: "Test Merchant",
    status: "active",
    totalVolume: 0,
    monthlyGrowth: 0,
    pendingPayout: 0,
    payoutSchedule: "weekly",
    contact: { owner: "Owner", email: "owner@test.example" },
    riskRating: "low",
    ...overrides,
  } as Merchant;
}

describe("weightedMonthlyGrowth", () => {
  it("weights each merchant's growth by its volume", () => {
    const result = weightedMonthlyGrowth([
      makeMerchant({ id: "a", totalVolume: 300, monthlyGrowth: 0.1 }),
      makeMerchant({ id: "b", totalVolume: 100, monthlyGrowth: -0.2 }),
    ]);
    // (300 * 0.1 + 100 * -0.2) / 400 = 0.025
    expect(result).toBeCloseTo(0.025, 10);
  });

  it("excludes zero-volume merchants so they don't dilute the average", () => {
    const result = weightedMonthlyGrowth([
      makeMerchant({ id: "a", totalVolume: 200, monthlyGrowth: 0.1 }),
      makeMerchant({ id: "new", totalVolume: 0, monthlyGrowth: 0.5 }),
    ]);
    expect(result).toBeCloseTo(0.1, 10);
  });

  it("returns null when nothing has volume (no divide-by-zero)", () => {
    expect(weightedMonthlyGrowth([])).toBeNull();
    expect(
      weightedMonthlyGrowth([
        makeMerchant({ id: "a", totalVolume: 0, monthlyGrowth: 0.3 }),
        makeMerchant({ id: "b", totalVolume: NaN, monthlyGrowth: 0.3 }),
      ])
    ).toBeNull();
  });

  it("treats non-finite growth as 0 instead of returning NaN", () => {
    const result = weightedMonthlyGrowth([
      makeMerchant({ id: "a", totalVolume: 100, monthlyGrowth: NaN }),
      makeMerchant({ id: "b", totalVolume: 100, monthlyGrowth: 0.2 }),
    ]);
    expect(result).toBeCloseTo(0.1, 10);
  });

  it("gives about +1.0% for the seed data", () => {
    const result = weightedMonthlyGrowth(getMerchants());
    expect(result).not.toBeNull();
    expect(result as number).toBeCloseTo(2550 / 259000, 10);
    expect(Math.round((result as number) * 1000) / 10).toBe(1);
  });
});

describe("countMerchantsByStatus", () => {
  it("counts each status for the seed data", () => {
    expect(countMerchantsByStatus(getMerchants())).toEqual({ active: 2, watch: 1, suspended: 1 });
  });

  it("returns zeros for no merchants and ignores unknown statuses", () => {
    expect(countMerchantsByStatus([])).toEqual({ active: 0, watch: 0, suspended: 0 });
    expect(countMerchantsByStatus([makeMerchant({ status: "mystery" as Merchant["status"] })])).toEqual({
      active: 0,
      watch: 0,
      suspended: 0,
    });
  });
});

describe("countMerchantsWithPendingPayout", () => {
  it("counts merchants with a positive pending payout", () => {
    expect(countMerchantsWithPendingPayout(getMerchants())).toBe(2);
    expect(countMerchantsWithPendingPayout([])).toBe(0);
  });
});
