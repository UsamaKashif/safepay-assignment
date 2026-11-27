/** @jest-environment node */
import { GET } from "../app/api/merchants/route";

describe("GET /api/merchants", () => {
  it("returns 200 with the full merchant list from the seed data", async () => {
    const res = await GET();
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.merchants).toHaveLength(4);
    expect(body.merchants.map((m: { id: string }) => m.id)).toEqual([
      "mrc_001",
      "mrc_002",
      "mrc_003",
      "mrc_004",
    ]);
  });

  it("includes the suspended merchant mrc_003", async () => {
    const res = await GET();
    const body = await res.json();
    const suspended = body.merchants.find((m: { id: string }) => m.id === "mrc_003");
    expect(suspended).toBeDefined();
    expect(suspended.status).toBe("suspended");
  });

  it("includes the zero-volume merchant mrc_004 with totalVolume 0", async () => {
    const res = await GET();
    const body = await res.json();
    const zero = body.merchants.find((m: { id: string }) => m.id === "mrc_004");
    expect(zero).toBeDefined();
    expect(zero.totalVolume).toBe(0);
  });
});
