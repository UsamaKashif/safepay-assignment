/** @jest-environment node */
import { NextRequest } from "next/server";
import { GET } from "../app/api/transactions/export/route";

const HEADER = "Transaction ID,Merchant ID,Merchant,Amount,Currency,Status,Card brand,Card last 4,Created at (UTC)";

const call = (qs = "") => GET(new NextRequest(`http://localhost/api/transactions/export${qs ? `?${qs}` : ""}`));
/**
 * Asserts the body starts with the UTF-8 BOM bytes (`Response.text()` would strip it), then returns the records
 * (the trailing CRLF leaves one empty tail entry, dropped).
 */
const records = async (res: Response) => {
  const bytes = new Uint8Array(await res.arrayBuffer());
  expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
  return new TextDecoder().decode(bytes.slice(3)).split("\r\n").slice(0, -1);
};

describe("GET /api/transactions/export", () => {
  it("returns the header plus every seed row (more than one default page) newest first", async () => {
    const res = await call();
    expect(res.status).toBe(200);
    expect(await records(res)).toEqual([
      HEADER,
      "txn_1006,mrc_003,Crescent Crafts,15400,PKR,succeeded,Mastercard,3311,2024-03-07T09:20:00.000Z",
      "txn_1005,mrc_003,Crescent Crafts,7850,PKR,manual_review,Visa,4556,2024-03-06T15:48:00.000Z",
      "txn_1004,mrc_002,ByteWorks,3120,PKR,failed,UnionPay,1102,2024-03-06T07:05:00.000Z",
      "txn_1003,mrc_001,Aurora Fashions,12600,PKR,refunded,Visa,9981,2024-03-05T13:33:00.000Z",
      "txn_1002,mrc_002,ByteWorks,9875,PKR,pending,Mastercard,7403,2024-03-04T10:45:00.000Z",
      "txn_1001,mrc_001,Aurora Fashions,2450,PKR,succeeded,Visa,2219,2024-03-04T08:12:00.000Z",
    ]);
  });

  it("filters by status", async () => {
    const rows = await records(await call("status=succeeded"));
    expect(rows.map((r) => r.split(",")[0])).toEqual(["Transaction ID", "txn_1006", "txn_1001"]);
  });

  it("filters by merchantId and inclusive date range", async () => {
    const rows = await records(await call("merchantId=mrc_002&from=2024-03-04&to=2024-03-04"));
    expect(rows).toEqual([HEADER, "txn_1002,mrc_002,ByteWorks,9875,PKR,pending,Mastercard,7403,2024-03-04T10:45:00.000Z"]);
  });

  it("ignores page and pageSize and still exports every matching row", async () => {
    const rows = await records(await call("page=2&pageSize=1"));
    expect(rows).toHaveLength(7);
    const past = await records(await call("page=99"));
    expect(past).toHaveLength(7);
  });

  it("sends CSV download headers with a filter-derived filename and no caching", async () => {
    const res = await call("status=failed&merchantId=mrc_002&from=2024-03-01&to=2024-03-31");
    expect(res.headers.get("Content-Type")).toBe("text/csv; charset=utf-8");
    expect(res.headers.get("Content-Disposition")).toBe(
      'attachment; filename="safepay-transactions-failed-mrc_002-from-2024-03-01-to-2024-03-31.csv"',
    );
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("uses the bare filename when unfiltered", async () => {
    const res = await call();
    expect(res.headers.get("Content-Disposition")).toBe('attachment; filename="safepay-transactions.csv"');
  });

  it("returns 400 with a message for an unknown status", async () => {
    const res = await call("status=foo");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: 'Invalid status "foo". Expected one of: succeeded, pending, failed, manual_review, refunded.',
    });
  });

  it("returns 400 for an impossible date", async () => {
    const res = await call("to=2024-02-30");
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('Invalid to "2024-02-30". Expected a real date in YYYY-MM-DD format.');
  });

  it("returns only the header row when nothing matches", async () => {
    const res = await call("merchantId=mrc_004");
    expect(res.status).toBe(200);
    expect(await records(res)).toEqual([HEADER]);
  });
});
