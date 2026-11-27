import type { Transaction } from "@/lib/data";
import {
  DEFAULT_PAGE_SIZE,
  parseTransactionQuery,
  queryTransactions,
  readTransactionQuery,
  toTransactionSearchParams,
  type TransactionQuery,
} from "@/lib/transactions";

const sp = (qs: string) => new URLSearchParams(qs);

const tx = (id: string, merchantId: string, status: Transaction["status"], createdAt: string): Transaction =>
  ({ id, merchantId, amount: 100, currency: "PKR", status, createdAt, cardBrand: "Visa", cardLast4: "0000" }) as Transaction;

const FIXTURE: Transaction[] = [
  tx("t1", "m1", "succeeded", "2024-03-04T08:00:00.000Z"),
  tx("t2", "m2", "pending", "2024-03-04T10:00:00.000Z"),
  tx("t3", "m1", "refunded", "2024-03-05T23:59:59.000Z"),
  tx("t4", "m2", "failed", "2024-03-06T00:00:00.000Z"),
  tx("t5", "m3", "manual_review", "2024-03-06T15:00:00.000Z"),
  tx("t6", "m3", "succeeded", "2024-03-06T15:00:00.000Z"), // same timestamp as t5 -> id desc tiebreak
];

const base: TransactionQuery = { page: 1, pageSize: 50 };

describe("parseTransactionQuery", () => {
  it("returns defaults for empty params", () => {
    expect(parseTransactionQuery(sp(""))).toEqual({
      ok: true,
      query: { page: 1, pageSize: DEFAULT_PAGE_SIZE },
    });
  });

  it("parses every valid param and treats empty strings as absent", () => {
    expect(parseTransactionQuery(sp("status=failed&merchantId=mrc_001&from=2024-03-01&to=2024-03-31&page=2&pageSize=10"))).toEqual({
      ok: true,
      query: { status: "failed", merchantId: "mrc_001", from: "2024-03-01", to: "2024-03-31", page: 2, pageSize: 10 },
    });
    expect(parseTransactionQuery(sp("status=&merchantId=&from=&to=&page=&pageSize="))).toEqual({
      ok: true,
      query: { page: 1, pageSize: DEFAULT_PAGE_SIZE },
    });
  });

  it.each([
    ["status=foo", 'Invalid status "foo". Expected one of: succeeded, pending, failed, manual_review, refunded.'],
    ["from=2024-02-30", 'Invalid from "2024-02-30". Expected a real date in YYYY-MM-DD format.'],
    ["to=03/04/2024", 'Invalid to "03/04/2024". Expected a real date in YYYY-MM-DD format.'],
    ["from=2024-3-4", 'Invalid from "2024-3-4". Expected a real date in YYYY-MM-DD format.'],
    ["from=2024-03-10&to=2024-03-01", 'Invalid date range: from "2024-03-10" is after to "2024-03-01".'],
    ["page=abc", 'Invalid page "abc". Expected a positive integer.'],
    ["page=0", 'Invalid page "0". Expected a positive integer.'],
    ["page=-1", 'Invalid page "-1". Expected a positive integer.'],
    ["page=1.5", 'Invalid page "1.5". Expected a positive integer.'],
    ["page=1e2", 'Invalid page "1e2". Expected a positive integer.'],
    ["pageSize=abc", 'Invalid pageSize "abc". Expected a positive integer.'],
    ["pageSize=101", 'Invalid pageSize "101". Must be at most 100.'],
  ])("rejects %s", (qs, error) => {
    expect(parseTransactionQuery(sp(qs))).toEqual({ ok: false, error });
  });

  it("accepts pageSize at the maximum and a leap day", () => {
    expect(parseTransactionQuery(sp("pageSize=100&from=2024-02-29")).ok).toBe(true);
  });

  it("does not treat an unknown merchantId as an error", () => {
    expect(parseTransactionQuery(sp("merchantId=nope")).ok).toBe(true);
  });
});

describe("readTransactionQuery", () => {
  it("falls back to defaults on empty input", () => {
    expect(readTransactionQuery(sp(""))).toEqual({ page: 1, pageSize: DEFAULT_PAGE_SIZE });
  });

  it("drops invalid fields individually and keeps valid ones", () => {
    expect(readTransactionQuery(sp("status=foo&merchantId=m1&from=nope&to=2024-03-05&page=0&pageSize=10"))).toEqual({
      merchantId: "m1",
      to: "2024-03-05",
      page: 1,
      pageSize: 10,
    });
    expect(readTransactionQuery(sp("status=failed&pageSize=999&page=3"))).toEqual({
      status: "failed",
      page: 3,
      pageSize: DEFAULT_PAGE_SIZE,
    });
  });

  it("drops both from and to when from is after to", () => {
    expect(readTransactionQuery(sp("from=2024-03-10&to=2024-03-01&status=failed"))).toEqual({
      status: "failed",
      page: 1,
      pageSize: DEFAULT_PAGE_SIZE,
    });
  });
});

describe("toTransactionSearchParams", () => {
  it("omits defaults and empties", () => {
    expect(toTransactionSearchParams({}).toString()).toBe("");
    expect(toTransactionSearchParams({ page: 1, pageSize: DEFAULT_PAGE_SIZE, merchantId: "" }).toString()).toBe("");
  });

  it("uses a stable key order", () => {
    const params = toTransactionSearchParams({
      pageSize: 10,
      page: 2,
      to: "2024-03-31",
      from: "2024-03-01",
      merchantId: "m1",
      status: "failed",
    });
    expect(params.toString()).toBe("status=failed&merchantId=m1&from=2024-03-01&to=2024-03-31&page=2&pageSize=10");
  });

  it("round-trips through readTransactionQuery", () => {
    const queries: TransactionQuery[] = [
      { page: 1, pageSize: DEFAULT_PAGE_SIZE },
      { status: "manual_review", merchantId: "mrc_003", from: "2024-03-01", to: "2024-03-07", page: 3, pageSize: 20 },
      { to: "2024-03-07", page: 1, pageSize: 100 },
    ];
    for (const q of queries) {
      expect(readTransactionQuery(toTransactionSearchParams(q))).toEqual(q);
    }
  });
});

describe("queryTransactions", () => {
  const ids = (q: Partial<TransactionQuery>) => queryTransactions(FIXTURE, { ...base, ...q }).transactions.map((t) => t.id);

  it("sorts newest first with id desc as the tiebreak", () => {
    expect(ids({})).toEqual(["t6", "t5", "t4", "t3", "t2", "t1"]);
  });

  it("does not mutate the input array", () => {
    const copy = [...FIXTURE];
    queryTransactions(FIXTURE, base);
    expect(FIXTURE).toEqual(copy);
  });

  it("filters by status", () => {
    expect(ids({ status: "succeeded" })).toEqual(["t6", "t1"]);
  });

  it("filters by merchantId", () => {
    expect(ids({ merchantId: "m2" })).toEqual(["t4", "t2"]);
    expect(ids({ merchantId: "unknown" })).toEqual([]);
  });

  it("treats from and to as inclusive UTC dates", () => {
    expect(ids({ from: "2024-03-05", to: "2024-03-05" })).toEqual(["t3"]);
    expect(ids({ from: "2024-03-06" })).toEqual(["t6", "t5", "t4"]);
    expect(ids({ to: "2024-03-04" })).toEqual(["t2", "t1"]);
  });

  it("combines filters", () => {
    expect(ids({ merchantId: "m1", from: "2024-03-05" })).toEqual(["t3"]);
  });

  it("paginates and reports metadata", () => {
    const page = queryTransactions(FIXTURE, { ...base, pageSize: 2, page: 2 });
    expect(page.transactions.map((t) => t.id)).toEqual(["t4", "t3"]);
    expect(page).toMatchObject({ total: 6, page: 2, pageSize: 2 });
  });

  it("returns an empty page with the real total when past the end", () => {
    const page = queryTransactions(FIXTURE, { ...base, pageSize: 4, page: 9 });
    expect(page.transactions).toEqual([]);
    expect(page).toMatchObject({ total: 6, page: 9, pageSize: 4 });
  });

  it("total reflects the filtered count", () => {
    expect(queryTransactions(FIXTURE, { ...base, status: "succeeded", pageSize: 1 }).total).toBe(2);
  });

  it("statusCounts ignore the status filter but respect merchant and date filters", () => {
    const counts = queryTransactions(FIXTURE, { ...base, status: "failed", merchantId: "m1" }).statusCounts;
    expect(counts).toEqual({ all: 2, succeeded: 1, pending: 0, failed: 0, manual_review: 0, refunded: 1 });

    const dated = queryTransactions(FIXTURE, { ...base, from: "2024-03-06" }).statusCounts;
    expect(dated).toEqual({ all: 3, succeeded: 1, pending: 0, failed: 1, manual_review: 1, refunded: 0 });
  });
});
