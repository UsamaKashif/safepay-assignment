/** @jest-environment node */
import { NextRequest } from "next/server";
import { GET, PATCH } from "../app/api/disputes/route";
import { getDisputes, type Dispute } from "../lib/data";

const call = (qs = "") =>
  GET(new NextRequest(`http://localhost/api/disputes${qs ? `?${qs}` : ""}`));
const idsOf = (body: { disputes: { id: string }[] }) => body.disputes.map((d) => d.id);

describe("GET /api/disputes", () => {
  it("returns all four seeded disputes with no filter", async () => {
    const res = await call();
    expect(res.status).toBe(200);
    expect(idsOf(await res.json())).toEqual(["dsp_601", "dsp_602", "dsp_603", "dsp_604"]);
  });

  it("treats an empty status as no filter", async () => {
    const res = await call("status=");
    expect(res.status).toBe(200);
    expect(idsOf(await res.json())).toHaveLength(4);
  });

  it("filters by status=won", async () => {
    const res = await call("status=won");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.disputes.length).toBeGreaterThan(0);
    expect(body.disputes.every((d: { status: string }) => d.status === "won")).toBe(true);
  });

  it("returns 400 for an unknown status", async () => {
    const res = await call("status=resolved");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "status must be one of: new, investigating, won, lost",
    });
  });

  it("is case-sensitive (WON -> 400)", async () => {
    const res = await call("status=WON");
    expect(res.status).toBe(400);
  });
});

describe("PATCH /api/disputes", () => {
  // PATCH mutates the module-level seed that the GET tests read: snapshot + restore.
  let snapshot: Dispute[];
  beforeEach(() => {
    snapshot = structuredClone(getDisputes());
  });
  afterEach(() => {
    jest.useRealTimers();
    const live = getDisputes();
    snapshot.forEach((original, i) => {
      for (const key of Object.keys(live[i])) delete (live[i] as Record<string, unknown>)[key];
      Object.assign(live[i], original);
    });
  });

  const patch = (body: unknown, qs = "") =>
    PATCH(
      new NextRequest(`http://localhost/api/disputes${qs ? `?${qs}` : ""}`, {
        method: "PATCH",
        body: typeof body === "string" ? body : JSON.stringify(body),
      })
    );
  const fetchDispute = async (id: string): Promise<Dispute> => {
    const body = await (await call()).json();
    return body.disputes.find((d: Dispute) => d.id === id);
  };

  it.each([
    ["dsp_601", "new", "won"],
    ["dsp_602", "investigating", "lost"],
  ] as const)("resolving %s (%s -> %s) stamps a valid ISO resolvedAt", async (id, _from, to) => {
    const before = Date.now();
    const res = await patch({ id, status: to });
    const after = Date.now();
    expect(res.status).toBe(200);
    const { dispute } = await res.json();
    expect(dispute.id).toBe(id);
    expect(dispute.status).toBe(to);
    expect(dispute.resolvedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    const stamped = Date.parse(dispute.resolvedAt);
    expect(stamped).toBeGreaterThanOrEqual(before);
    expect(stamped).toBeLessThanOrEqual(after);
  });

  it("stamps resolvedAt from the current clock (fake timers)", async () => {
    jest.useFakeTimers({ now: new Date("2030-01-02T03:04:05.000Z") });
    const { dispute } = await (await patch({ id: "dsp_601", status: "won" })).json();
    expect(dispute.resolvedAt).toBe("2030-01-02T03:04:05.000Z");
  });

  it("reopening a resolved dispute clears resolvedAt", async () => {
    const res = await patch({ id: "dsp_603", status: "investigating" });
    expect(res.status).toBe(200);
    const { dispute } = await res.json();
    expect(dispute.status).toBe("investigating");
    expect(dispute).not.toHaveProperty("resolvedAt");
  });

  it("a subsequent GET reflects the change", async () => {
    await patch({ id: "dsp_601", status: "won" });
    const stored = await fetchDispute("dsp_601");
    expect(stored.status).toBe("won");
    expect(stored.resolvedAt).toBeDefined();
    await patch({ id: "dsp_603", status: "new" });
    expect(await fetchDispute("dsp_603")).not.toHaveProperty("resolvedAt");
  });

  it("restamps resolvedAt when re-resolving (won -> lost)", async () => {
    const { dispute } = await (await patch({ id: "dsp_603", status: "lost" })).json();
    expect(dispute.status).toBe("lost");
    expect(dispute.resolvedAt).not.toBe("2024-03-08T08:30:00.000Z");
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await patch("{not json");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Invalid JSON body" });
  });

  it.each([["null", "null"], ["array", "[]"], ["string", '"won"']])(
    "returns 400 for a non-object body (%s)",
    async (_label, raw) => {
      const res = await patch(raw);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "Invalid JSON body" });
    }
  );

  it.each([
    ["missing", { status: "won" }],
    ["empty", { id: "", status: "won" }],
    ["not a string", { id: 601, status: "won" }],
  ])("returns 400 when id is %s", async (_label, body) => {
    const res = await patch(body);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "id is required" });
  });

  it.each([["WON"], ["resolved"], [""], [null]])("returns 400 for bad status %j", async (status) => {
    const res = await patch({ id: "dsp_601", status });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "status must be one of: new, investigating, won, lost",
    });
    expect((await fetchDispute("dsp_601")).status).toBe("new");
  });

  it("returns 400 for a missing status", async () => {
    expect((await patch({ id: "dsp_601" })).status).toBe(400);
  });

  it("returns 404 for an unknown id", async () => {
    const res = await patch({ id: "dsp_nope", status: "won" });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Dispute not found" });
  });

  it("?simulateError=1 returns 500 without mutating", async () => {
    const res = await patch({ id: "dsp_601", status: "won" }, "simulateError=1");
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Simulated server error" });
    const stored = await fetchDispute("dsp_601");
    expect(stored.status).toBe("new");
    expect(stored).not.toHaveProperty("resolvedAt");
  });

  it("?simulateError=1 still validates first (bad status -> 400, unknown id -> 404)", async () => {
    expect((await patch({ id: "dsp_601", status: "WON" }, "simulateError=1")).status).toBe(400);
    expect((await patch({ id: "dsp_nope", status: "won" }, "simulateError=1")).status).toBe(404);
  });
});

describe("GET /api/disputes?q= (STRETCH type-ahead search)", () => {
  it("matches reason text case-insensitively", async () => {
    const res = await call("q=DUPLICATE");
    expect(res.status).toBe(200);
    expect(idsOf(await res.json())).toEqual(["dsp_602"]);
  });

  it("matches a dispute id", async () => {
    expect(idsOf(await (await call("q=dsp_603")).json())).toEqual(["dsp_603"]);
  });

  it("returns an empty list (200) when nothing matches", async () => {
    const res = await call("q=zzz-no-match");
    expect(res.status).toBe(200);
    expect((await res.json()).disputes).toEqual([]);
  });

  it("combines with the status filter and still rejects a bad status", async () => {
    expect((await call("status=bogus&q=dsp")).status).toBe(400);
  });
});
