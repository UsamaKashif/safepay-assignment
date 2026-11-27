import { getDisputes, type Dispute } from "../lib/data";
import {
  DISPUTE_STATUSES,
  applyStatusChange,
  countByStatus,
  filterDisputesByTab,
  isDisputeStatus,
  isResolved,
  updateDisputeStatus,
} from "../lib/disputes";

describe("isDisputeStatus", () => {
  it("lists the four statuses", () => {
    expect([...DISPUTE_STATUSES]).toEqual(["new", "investigating", "won", "lost"]);
  });

  it.each(["new", "investigating", "won", "lost"])("accepts %s", (s) => {
    expect(isDisputeStatus(s)).toBe(true);
  });

  it.each(["", "WON", "resolved", " won", "all"])("rejects %j", (s) => {
    expect(isDisputeStatus(s)).toBe(false);
  });
});

const base: Dispute = {
  id: "dsp_x",
  transactionId: "txn_x",
  merchantId: "mrc_001",
  reason: "Test",
  status: "new",
  openedAt: "2024-03-06T09:00:00.000Z",
} as Dispute;

describe("isResolved", () => {
  it("is true only for won and lost", () => {
    expect(DISPUTE_STATUSES.filter(isResolved)).toEqual(["won", "lost"]);
  });
});

describe("applyStatusChange", () => {
  const now = new Date("2024-04-01T12:00:00.000Z");

  it("stamps resolvedAt when resolving", () => {
    const next = applyStatusChange(base, "won", now);
    expect(next.status).toBe("won");
    expect(next.resolvedAt).toBe(now.toISOString());
  });

  it("clears resolvedAt when reopening", () => {
    const resolved = { ...base, status: "lost", resolvedAt: now.toISOString() } as Dispute;
    const next = applyStatusChange(resolved, "investigating", now);
    expect(next.status).toBe("investigating");
    expect(next).not.toHaveProperty("resolvedAt");
  });

  it("does not mutate the input", () => {
    applyStatusChange(base, "won", now);
    expect(base.status).toBe("new");
    expect(base).not.toHaveProperty("resolvedAt");
  });
});

describe("countByStatus / filterDisputesByTab", () => {
  const rows = [
    base,
    { ...base, id: "b", status: "won" },
    { ...base, id: "c", status: "won" },
    { ...base, id: "d", status: "lost" },
  ] as Dispute[];

  it("counts per status plus all", () => {
    expect(countByStatus(rows)).toEqual({ all: 4, new: 1, investigating: 0, won: 2, lost: 1 });
  });

  it("counts an empty list as zeros", () => {
    expect(countByStatus([])).toEqual({ all: 0, new: 0, investigating: 0, won: 0, lost: 0 });
  });

  it("filters by tab, 'all' returns everything", () => {
    expect(filterDisputesByTab(rows, "all")).toHaveLength(4);
    expect(filterDisputesByTab(rows, "won").map((d) => d.id)).toEqual(["b", "c"]);
    expect(filterDisputesByTab(rows, "investigating")).toEqual([]);
  });
});

describe("updateDisputeStatus", () => {
  const now = new Date("2024-04-01T12:00:00.000Z");
  let snapshot: Dispute[];
  beforeEach(() => {
    snapshot = JSON.parse(JSON.stringify(getDisputes())) as Dispute[]; // jsdom env has no structuredClone
  });
  afterEach(() => {
    const live = getDisputes();
    snapshot.forEach((original, i) => {
      for (const key of Object.keys(live[i])) delete (live[i] as Record<string, unknown>)[key];
      Object.assign(live[i], original);
    });
  });

  it("returns undefined for an unknown id", () => {
    expect(updateDisputeStatus("dsp_nope", "won", now)).toBeUndefined();
  });

  it("mutates the stored record in place and stamps resolvedAt", () => {
    const stored = getDisputes().find((d) => d.id === "dsp_601")!;
    const updated = updateDisputeStatus("dsp_601", "won", now);
    expect(updated).toBe(stored);
    expect(stored.status).toBe("won");
    expect(stored.resolvedAt).toBe(now.toISOString());
  });

  it("clears resolvedAt on the stored record when reopening", () => {
    const updated = updateDisputeStatus("dsp_603", "investigating", now);
    expect(updated?.status).toBe("investigating");
    expect(updated).not.toHaveProperty("resolvedAt");
    expect(getDisputes().find((d) => d.id === "dsp_603")).not.toHaveProperty("resolvedAt");
  });

  it("restamps resolvedAt when re-resolving", () => {
    expect(updateDisputeStatus("dsp_603", "lost", now)?.resolvedAt).toBe(now.toISOString());
  });
});
