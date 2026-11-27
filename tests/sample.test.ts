import { getMerchants, getTransactions, getDisputes } from "@/lib/data";

describe("mock data", () => {
  it("provides merchant fixtures", () => {
    const merchants = getMerchants();
    expect(merchants.length).toBeGreaterThan(3);
    expect(merchants.some((merchant) => merchant.status === "suspended")).toBe(true);
  });

  it("surfaces transactions with varied statuses", () => {
    const transactions = getTransactions();
    const statuses = new Set(transactions.map((txn) => txn.status));
    expect(statuses.has("failed")).toBe(true);
    expect(statuses.has("manual_review")).toBe(true);
  });

  it("includes resolved disputes", () => {
    const disputes = getDisputes();
    expect(disputes.some((dispute) => dispute.status === "won")).toBe(true);
    expect(disputes.some((dispute) => dispute.status === "lost")).toBe(true);
  });
});
