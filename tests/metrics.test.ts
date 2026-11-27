import { summarizeMerchants } from "@/lib/metrics";
import { getDisputes, getMerchants } from "@/lib/data";
import type { Dispute, Merchant } from "@/lib/data";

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

function makeDispute(overrides: Partial<Dispute> = {}): Dispute {
  return {
    id: "dsp_test",
    transactionId: "txn_test",
    merchantId: "mrc_test",
    reason: "Test",
    status: "new",
    openedAt: "2024-03-06T09:00:00.000Z",
    ...overrides,
  } as Dispute;
}

describe("summarizeMerchants", () => {
  it("returns all zeros for empty input", () => {
    expect(summarizeMerchants([], [])).toEqual({
      totalVolume: 0,
      pendingPayouts: 0,
      activeMerchants: 0,
      totalMerchants: 0,
      merchantsWithoutVolume: 0,
      openDisputes: 0,
    });
  });

  it("sums volume and pending payouts and counts merchants", () => {
    const result = summarizeMerchants([
      makeMerchant({ id: "a", totalVolume: 1000, pendingPayout: 50 }),
      makeMerchant({ id: "b", totalVolume: 2500, pendingPayout: 25 }),
    ]);
    expect(result.totalVolume).toBe(3500);
    expect(result.pendingPayouts).toBe(75);
    expect(result.totalMerchants).toBe(2);
  });

  it("excludes suspended merchants from active but counts watchlist ones; suspended volume still in total", () => {
    const result = summarizeMerchants([
      makeMerchant({ id: "a", status: "active", totalVolume: 100 }),
      makeMerchant({ id: "b", status: "watch", totalVolume: 200 }),
      makeMerchant({ id: "c", status: "suspended", totalVolume: 400 }),
    ]);
    expect(result.activeMerchants).toBe(2);
    expect(result.totalMerchants).toBe(3);
    expect(result.totalVolume).toBe(700);
  });

  it("counts a zero-volume merchant as active and without volume, without skewing sums", () => {
    const result = summarizeMerchants([
      makeMerchant({ id: "a", totalVolume: 300, pendingPayout: 30 }),
      makeMerchant({ id: "new", totalVolume: 0, pendingPayout: 0 }),
    ]);
    expect(result.merchantsWithoutVolume).toBe(1);
    expect(result.activeMerchants).toBe(2);
    expect(result.totalVolume).toBe(300);
    expect(result.pendingPayouts).toBe(30);
  });

  it("treats NaN and missing numeric values as 0 so totals never become NaN", () => {
    const result = summarizeMerchants([
      makeMerchant({ id: "a", totalVolume: 500, pendingPayout: 20 }),
      makeMerchant({ id: "b", totalVolume: NaN, pendingPayout: NaN }),
      makeMerchant({
        id: "c",
        totalVolume: undefined,
        pendingPayout: undefined,
      } as unknown as Partial<Merchant>),
    ]);
    expect(result.totalVolume).toBe(500);
    expect(result.pendingPayouts).toBe(20);
    expect(result.merchantsWithoutVolume).toBe(2);
  });

  it("counts only new and investigating disputes as open", () => {
    const disputes = [
      makeDispute({ id: "1", status: "new" }),
      makeDispute({ id: "2", status: "investigating" }),
      makeDispute({ id: "3", status: "investigating" }),
      makeDispute({ id: "4", status: "won" }),
      makeDispute({ id: "5", status: "lost" }),
    ];
    expect(summarizeMerchants([], disputes).openDisputes).toBe(3);
  });

  it("does not mutate its inputs", () => {
    const merchants = [makeMerchant({ id: "a", totalVolume: 10 })];
    const disputes = [makeDispute({ id: "1" })];
    const merchantsBefore = JSON.stringify(merchants);
    const disputesBefore = JSON.stringify(disputes);
    summarizeMerchants(merchants, disputes);
    expect(JSON.stringify(merchants)).toBe(merchantsBefore);
    expect(JSON.stringify(disputes)).toBe(disputesBefore);
  });

  it("summarizes the real seed data", () => {
    expect(summarizeMerchants(getMerchants(), getDisputes())).toEqual({
      totalVolume: 259000,
      pendingPayouts: 15600,
      activeMerchants: 3,
      totalMerchants: 4,
      merchantsWithoutVolume: 1,
      openDisputes: 2,
    });
  });
});
