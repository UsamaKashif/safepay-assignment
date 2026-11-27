import { act, render, renderHook, waitFor } from "@testing-library/react";
import {
  RECENT_MERCHANTS_LIMIT,
  RECENT_MERCHANTS_STORAGE_KEY,
  pushRecentMerchantId,
  recordMerchantView,
  resetRecentMerchantsHydration,
  useRecentMerchantIds,
  useRecentMerchantsStore,
} from "@/lib/recent-merchants";
import { RecordMerchantView } from "@/components/merchant/RecordMerchantView";

const seed = (ids: unknown) =>
  localStorage.setItem(
    RECENT_MERCHANTS_STORAGE_KEY,
    JSON.stringify({ state: { ids }, version: 1 })
  );
const stored = () =>
  JSON.parse(localStorage.getItem(RECENT_MERCHANTS_STORAGE_KEY) ?? "null");

beforeEach(() => {
  localStorage.clear();
  resetRecentMerchantsHydration();
});

describe("pushRecentMerchantId", () => {
  it("puts a new id at the front", () => {
    expect(pushRecentMerchantId(["a", "b"], "c")).toEqual(["c", "a", "b"]);
  });
  it("moves an existing id to the front without duplicating", () => {
    expect(pushRecentMerchantId(["a", "b", "c"], "c")).toEqual(["c", "a", "b"]);
  });
  it("caps at the limit, dropping the oldest", () => {
    expect(pushRecentMerchantId(["a", "b", "c"], "d", 3)).toEqual(["d", "a", "b"]);
    const many = Array.from({ length: 9 }, (_, i) => `m${i}`);
    expect(pushRecentMerchantId(many, "x")).toHaveLength(RECENT_MERCHANTS_LIMIT);
  });
});

describe("recordMerchantView", () => {
  it("persists under the storage key", async () => {
    await recordMerchantView("m1");
    expect(stored().state.ids).toEqual(["m1"]);
    expect(useRecentMerchantsStore.getState().ids).toEqual(["m1"]);
  });

  it("preserves pre-existing stored history", async () => {
    seed(["old1", "old2"]);
    await recordMerchantView("new");
    expect(stored().state.ids).toEqual(["new", "old1", "old2"]);
  });

  it("is safe to call concurrently", async () => {
    seed(["old"]);
    await Promise.all([recordMerchantView("a"), recordMerchantView("b")]);
    expect(stored().state.ids).toEqual(["b", "a", "old"]);
  });

  it.each([
    ["non-array", { oops: true }],
    ["non-string ids", [1, null, "ok"]],
  ])("treats malformed storage (%s) safely", async (_n, bad) => {
    seed(bad);
    await recordMerchantView("m1");
    const ids = stored().state.ids;
    expect(ids[0]).toBe("m1");
    expect(ids.every((i: unknown) => typeof i === "string")).toBe(true);
  });

  it("survives unparseable storage", async () => {
    localStorage.setItem(RECENT_MERCHANTS_STORAGE_KEY, "{not json");
    await expect(recordMerchantView("m1")).resolves.toBeUndefined();
    expect(useRecentMerchantsStore.getState().ids).toEqual(["m1"]);
  });
});

describe("useRecentMerchantIds", () => {
  it("returns [] on first render then persisted ids after mount", async () => {
    seed(["a", "b"]);
    const seen: string[][] = [];
    function Probe() {
      seen.push(useRecentMerchantIds());
      return null;
    }
    render(<Probe />);
    expect(seen[0]).toEqual([]);
    await waitFor(() => expect(seen[seen.length - 1]).toEqual(["a", "b"]));
  });

  it("re-renders when a view is recorded", async () => {
    const { result } = renderHook(() => useRecentMerchantIds());
    await waitFor(() => expect(result.current).toEqual([]));
    await act(async () => {
      await recordMerchantView("z");
    });
    expect(result.current).toEqual(["z"]);
  });

  it("returns a stable reference between renders", () => {
    const { result, rerender } = renderHook(() => useRecentMerchantIds());
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});

describe("RecordMerchantView", () => {
  it("renders nothing and records the merchant", async () => {
    const { container } = render(<RecordMerchantView merchantId="m9" />);
    expect(container).toBeEmptyDOMElement();
    await waitFor(() => expect(stored()?.state.ids).toEqual(["m9"]));
  });
});
