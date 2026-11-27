/** @jest-environment node */
import { NextRequest } from "next/server";
import { GET } from "../app/api/transactions/route";

const call = (qs = "") => GET(new NextRequest(`http://localhost/api/transactions${qs ? `?${qs}` : ""}`));
const idsOf = (body: { transactions: { id: string }[] }) => body.transactions.map((t) => t.id);

describe("GET /api/transactions", () => {
  it("returns the first page newest first with metadata and status counts", async () => {
    const res = await call();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(idsOf(body)).toEqual(["txn_1006", "txn_1005", "txn_1004", "txn_1003", "txn_1002"]);
    expect(body).toMatchObject({ total: 6, page: 1, pageSize: 5 });
    expect(body.statusCounts).toEqual({ all: 6, succeeded: 2, pending: 1, failed: 1, manual_review: 1, refunded: 1 });
  });

  it("filters by status", async () => {
    const body = await (await call("status=succeeded")).json();
    expect(idsOf(body)).toEqual(["txn_1006", "txn_1001"]);
    expect(body.total).toBe(2);
    expect(body.statusCounts.all).toBe(6);
  });

  it("paginates (pageSize=2 page=2)", async () => {
    const body = await (await call("pageSize=2&page=2")).json();
    expect(idsOf(body)).toEqual(["txn_1004", "txn_1003"]);
    expect(body).toMatchObject({ total: 6, page: 2, pageSize: 2 });
  });

  it("returns an empty page, not an error, past the end", async () => {
    const res = await call("page=99");
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ transactions: [], total: 6, page: 99 });
  });

  it("filters by merchantId and inclusive date range", async () => {
    const body = await (await call("merchantId=mrc_002&from=2024-03-04&to=2024-03-04")).json();
    expect(idsOf(body)).toEqual(["txn_1002"]);
    expect(body.total).toBe(1);
  });

  it("returns 400 with a message for an unknown status", async () => {
    const res = await call("status=foo");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: 'Invalid status "foo". Expected one of: succeeded, pending, failed, manual_review, refunded.',
    });
  });

  it("returns 400 for an impossible date", async () => {
    const res = await call("from=2024-02-30");
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('Invalid from "2024-02-30". Expected a real date in YYYY-MM-DD format.');
  });

  it("returns 400 for a non-numeric page", async () => {
    const res = await call("page=abc");
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('Invalid page "abc". Expected a positive integer.');
  });
});
