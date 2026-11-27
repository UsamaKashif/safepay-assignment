/** @jest-environment node */
import { getMerchantById, getMerchants, type Transaction } from "@/lib/data";
import {
  getPayoutsEmptyReason,
  getSucceededTransactionsForMerchant,
  isNewMerchant,
  isPayoutSchedule,
} from "@/lib/merchant";

function txn(
  id: string,
  merchantId: string,
  createdAt: string,
  status: Transaction["status"] = "succeeded"
): Transaction {
  return {
    id,
    merchantId,
    amount: 100,
    currency: "PKR",
    status,
    createdAt,
    cardBrand: "Visa",
    cardLast4: "0000",
  } as Transaction;
}

describe("getMerchantById", () => {
  it("returns the merchant for a known id", () => {
    expect(getMerchantById("mrc_001")?.name).toBe("Aurora Fashions");
  });

  it("returns undefined for an unknown id", () => {
    expect(getMerchantById("mrc_999")).toBeUndefined();
  });
});

describe("isPayoutSchedule", () => {
  it.each(["daily", "weekly", "monthly", "manual"])("accepts %s", (v) => {
    expect(isPayoutSchedule(v)).toBe(true);
  });

  it.each([
    ["unknown string", "yearly"],
    ["wrong case", "Daily"],
    ["empty string", ""],
    ["null", null],
    ["undefined", undefined],
    ["number", 1],
    ["object", { value: "daily" }],
  ])("rejects %s", (_label, v) => {
    expect(isPayoutSchedule(v)).toBe(false);
  });
});

describe("isNewMerchant", () => {
  it("is true for zero volume (mrc_004)", () => {
    expect(isNewMerchant(getMerchantById("mrc_004")!)).toBe(true);
  });

  it("is false for a merchant with volume (mrc_001)", () => {
    expect(isNewMerchant(getMerchantById("mrc_001")!)).toBe(false);
  });
});

describe("getPayoutsEmptyReason", () => {
  it("is 'no-volume' for the zero-volume merchant (mrc_004)", () => {
    expect(getPayoutsEmptyReason(getMerchantById("mrc_004")!)).toBe("no-volume");
  });

  it("is 'suspended' for the suspended merchant (mrc_003)", () => {
    expect(getPayoutsEmptyReason(getMerchantById("mrc_003")!)).toBe("suspended");
  });

  it("is 'none-settled' for a watchlist merchant with volume (mrc_002)", () => {
    expect(getPayoutsEmptyReason(getMerchantById("mrc_002")!)).toBe("none-settled");
  });

  it("prefers 'no-volume' over 'suspended' when both apply", () => {
    const base = getMerchants()[0];
    expect(
      getPayoutsEmptyReason({ ...base, totalVolume: 0, status: "suspended" })
    ).toBe("no-volume");
  });
});

describe("getSucceededTransactionsForMerchant", () => {
  it("returns no rows for a merchant with no succeeded transactions (mrc_002)", () => {
    expect(getSucceededTransactionsForMerchant("mrc_002")).toEqual([]);
  });

  it("returns the single succeeded seed transaction for mrc_001", () => {
    const rows = getSucceededTransactionsForMerchant("mrc_001");
    expect(rows.map((t) => t.id)).toEqual(["txn_1001"]);
  });

  it("returns only succeeded rows for the given merchant, newest first", () => {
    const list = [
      txn("a", "m1", "2024-03-01T00:00:00.000Z"),
      txn("b", "m1", "2024-03-03T00:00:00.000Z"),
      txn("c", "m1", "2024-03-02T00:00:00.000Z"),
      txn("d", "m1", "2024-03-09T00:00:00.000Z", "failed"),
      txn("e", "m2", "2024-03-10T00:00:00.000Z"),
    ];
    expect(
      getSucceededTransactionsForMerchant("m1", list).map((t) => t.id)
    ).toEqual(["b", "c", "a"]);
  });

  it("respects the limit (default 10, overridable)", () => {
    const list = Array.from({ length: 12 }, (_, i) =>
      txn(`t${i}`, "m1", `2024-03-${String(i + 1).padStart(2, "0")}T00:00:00.000Z`)
    );
    expect(getSucceededTransactionsForMerchant("m1", list)).toHaveLength(10);
    expect(getSucceededTransactionsForMerchant("m1", list, 3).map((t) => t.id)).toEqual([
      "t11",
      "t10",
      "t9",
    ]);
  });

  it("does not mutate the input array", () => {
    const list = [
      txn("a", "m1", "2024-03-01T00:00:00.000Z"),
      txn("b", "m1", "2024-03-03T00:00:00.000Z"),
    ];
    const copy = [...list];
    getSucceededTransactionsForMerchant("m1", list);
    expect(list).toEqual(copy);
  });
});
