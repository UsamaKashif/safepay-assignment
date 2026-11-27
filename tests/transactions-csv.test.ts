import type { Transaction } from "@/lib/data";
import { filterTransactions } from "@/lib/transactions";
import { transactionsCsvFilename, transactionsToCsv } from "@/lib/transactions-csv";

const txn = (over: Partial<Transaction> & { id: string }): Transaction => ({
  merchantId: "mrc_001",
  amount: 100,
  currency: "PKR",
  status: "succeeded",
  createdAt: "2024-03-04T08:12:00.000Z",
  cardBrand: "Visa",
  cardLast4: "2219",
  ...over,
});

describe("filterTransactions", () => {
  const rows = [
    txn({ id: "txn_a", createdAt: "2024-03-04T08:00:00.000Z" }),
    txn({ id: "txn_b", createdAt: "2024-03-06T08:00:00.000Z", status: "failed" }),
    txn({ id: "txn_c", createdAt: "2024-03-06T08:00:00.000Z", merchantId: "mrc_002" }),
    txn({ id: "txn_d", createdAt: "2024-03-08T23:59:59.000Z", merchantId: "mrc_002", status: "failed" }),
  ];
  const ids = (list: Transaction[]) => list.map((t) => t.id);

  it("returns every row newest first (createdAt desc, then id desc) when unfiltered", () => {
    expect(ids(filterTransactions(rows, {}))).toEqual(["txn_d", "txn_c", "txn_b", "txn_a"]);
  });

  it("applies status, merchant and inclusive date filters together", () => {
    expect(ids(filterTransactions(rows, { status: "failed" }))).toEqual(["txn_d", "txn_b"]);
    expect(ids(filterTransactions(rows, { merchantId: "mrc_002" }))).toEqual(["txn_d", "txn_c"]);
    expect(ids(filterTransactions(rows, { from: "2024-03-06", to: "2024-03-08" }))).toEqual(["txn_d", "txn_c", "txn_b"]);
    expect(ids(filterTransactions(rows, { status: "failed", merchantId: "mrc_002", from: "2024-03-08" }))).toEqual(["txn_d"]);
  });

  it("does not mutate its input", () => {
    const copy = [...rows];
    filterTransactions(rows, {});
    expect(rows).toEqual(copy);
  });
});

describe("transactionsToCsv", () => {
  const header = "Transaction ID,Merchant ID,Merchant,Amount,Currency,Status,Card brand,Card last 4,Created at (UTC)\r\n";

  it("writes the header and one row with merchant name, raw status and ISO timestamp", () => {
    const csv = transactionsToCsv(
      [txn({ id: "txn_1001", amount: 2450, status: "manual_review", cardLast4: "0042" })],
      new Map([["mrc_001", "Aurora Fashions"]]),
    );
    expect(csv).toBe(`${header}txn_1001,mrc_001,Aurora Fashions,2450,PKR,manual_review,Visa,0042,2024-03-04T08:12:00.000Z\r\n`);
  });

  it("leaves the merchant name empty for an unknown merchant", () => {
    const csv = transactionsToCsv([txn({ id: "txn_1", merchantId: "mrc_zzz" })], new Map());
    expect(csv).toBe(`${header}txn_1,mrc_zzz,,100,PKR,succeeded,Visa,2219,2024-03-04T08:12:00.000Z\r\n`);
  });

  it("quotes merchant names with commas and returns only the header for no rows", () => {
    const names = new Map([["mrc_001", "Acme, Inc"]]);
    expect(transactionsToCsv([txn({ id: "txn_1" })], names)).toContain(',"Acme, Inc",');
    expect(transactionsToCsv([], names)).toBe(header);
  });
});

describe("transactionsCsvFilename", () => {
  it("is the bare name with no filters", () => {
    expect(transactionsCsvFilename({})).toBe("safepay-transactions.csv");
  });

  it("appends every active filter in order", () => {
    expect(
      transactionsCsvFilename({ status: "failed", merchantId: "mrc_001", from: "2024-03-01", to: "2024-03-31" }),
    ).toBe("safepay-transactions-failed-mrc_001-from-2024-03-01-to-2024-03-31.csv");
  });

  it("includes only the filters that are set", () => {
    expect(transactionsCsvFilename({ from: "2024-03-01" })).toBe("safepay-transactions-from-2024-03-01.csv");
    expect(transactionsCsvFilename({ status: "refunded" })).toBe("safepay-transactions-refunded.csv");
  });

  it("replaces unsafe characters in the merchant id with underscores", () => {
    expect(transactionsCsvFilename({ merchantId: 'a/b"c d.csv' })).toBe("safepay-transactions-a_b_c_d_csv.csv");
  });
});
