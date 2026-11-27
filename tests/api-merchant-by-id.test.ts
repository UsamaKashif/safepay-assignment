/** @jest-environment node */
import { NextRequest } from "next/server";
import { GET, PATCH } from "../app/api/merchants/[id]/route";

function call(id: string) {
  return GET(new NextRequest(`http://localhost/api/merchants/${id}`), {
    params: { id },
  });
}

function patch(id: string, body: unknown, query = "") {
  return PATCH(
    new NextRequest(`http://localhost/api/merchants/${id}${query}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
    { params: { id } }
  );
}

describe("GET /api/merchants/[id]", () => {
  it("returns 200 with the merchant for a known id", async () => {
    const res = await call("mrc_001");
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.merchant).toMatchObject({
      id: "mrc_001",
      name: "Aurora Fashions",
      status: "active",
      payoutSchedule: "weekly",
    });
  });

  it("returns the zero-volume merchant mrc_004 as-is", async () => {
    const res = await call("mrc_004");
    expect(res.status).toBe(200);
    expect((await res.json()).merchant.totalVolume).toBe(0);
  });

  it("returns 404 with an error message for an unknown id", async () => {
    const res = await call("mrc_999");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Merchant not found" });
  });
});

describe("PATCH /api/merchants/[id]", () => {
  // Mutations are in-memory per process: put the seed value back after each test.
  afterEach(async () => {
    await patch("mrc_001", { payoutSchedule: "weekly" });
  });

  it("updates the payout schedule and a later GET returns it", async () => {
    const res = await patch("mrc_001", { payoutSchedule: "daily" });
    expect(res.status).toBe(200);
    expect((await res.json()).merchant).toMatchObject({
      id: "mrc_001",
      payoutSchedule: "daily",
    });

    const after = await (await call("mrc_001")).json();
    expect(after.merchant.payoutSchedule).toBe("daily");
  });

  it.each([
    ["an unknown value", { payoutSchedule: "yearly" }],
    ["a non-string value", { payoutSchedule: 7 }],
    ["a missing field", {}],
  ])("returns 400 for %s and leaves the schedule unchanged", async (_l, body) => {
    const res = await patch("mrc_001", body);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "payoutSchedule must be one of: daily, weekly, monthly, manual",
    });

    const after = await (await call("mrc_001")).json();
    expect(after.merchant.payoutSchedule).toBe("weekly");
  });

  it("returns 500 for ?simulateError=1 and leaves the schedule unchanged", async () => {
    const res = await patch("mrc_001", { payoutSchedule: "daily" }, "?simulateError=1");
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Simulated server error" });

    const after = await (await call("mrc_001")).json();
    expect(after.merchant.payoutSchedule).toBe("weekly");
  });

  it("still returns 404/400 before simulating the error", async () => {
    expect((await patch("mrc_999", { payoutSchedule: "daily" }, "?simulateError=1")).status).toBe(404);
    expect((await patch("mrc_001", { payoutSchedule: "nope" }, "?simulateError=1")).status).toBe(400);
  });

  it("only simulates the error when simulateError is exactly 1", async () => {
    const res = await patch("mrc_001", { payoutSchedule: "daily" }, "?simulateError=0");
    expect(res.status).toBe(200);
  });

  it("returns 404 for an unknown id even with a valid body", async () => {
    const res = await patch("mrc_999", { payoutSchedule: "daily" });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Merchant not found" });
  });

  it("returns 404 (not 400) for an unknown id with an invalid body", async () => {
    const res = await patch("mrc_999", "{not json");
    expect(res.status).toBe(404);
  });

  it.each([
    ["malformed JSON", "{not json"],
    ["an empty body", ""],
    ["a JSON array", "[]"],
    ["a JSON null", "null"],
    ["a JSON string", '"daily"'],
  ])("returns 400 for %s", async (_l, raw) => {
    const res = await patch("mrc_001", raw);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Invalid JSON body" });
  });
});
